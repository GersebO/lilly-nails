#!/usr/bin/env bash
# Prueba de restauración del último respaldo en un contenedor y una carpeta desechables.
# No toca la base publicada: solo la lee para comparar cantidades.
# Uso: bash deploy/restore.sh --test
set -euo pipefail
cd "$(dirname "$0")/.."
DEST="${LILLY_BACKUP_DIR:-$HOME/backups/lilly}"
[ "${1:-}" = "--test" ] || { echo "Uso: bash deploy/restore.sh --test"; exit 1; }

DUMP="$(ls -1 "$DEST"/db-*.sql.gz 2>/dev/null | tail -1 || true)"
[ -n "$DUMP" ] || { echo "No hay respaldos en $DEST"; exit 1; }
FILES="${DUMP%/*}/uploads-${DUMP##*/db-}"
FILES="${FILES%.sql.gz}.tar.gz"
[ -f "$FILES" ] || { echo "Falta el archivo de fotos $FILES"; exit 1; }

NAME="lilly-restore-test-$$"
TMP="$(mktemp -d)"
trap 'docker rm -f -v "$NAME" >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT

# Sin puertos publicados ni red: solo se accede con docker exec
docker run -d --name "$NAME" --network none -e POSTGRES_USER=lilly -e POSTGRES_DB=lilly_nails -e POSTGRES_HOST_AUTH_METHOD=trust postgres:18-alpine >/dev/null
for i in $(seq 1 60); do
  docker exec "$NAME" pg_isready -h 127.0.0.1 -U lilly -d lilly_nails >/dev/null 2>&1 && break
  [ "$i" = 60 ] && { echo "El contenedor de prueba no arrancó"; exit 1; }
  sleep 1
done

gunzip -c "$DUMP" | docker exec -i "$NAME" psql -q -v ON_ERROR_STOP=1 -U lilly -d lilly_nails >/dev/null
tar -xzf "$FILES" -C "$TMP"

COUNTS="SELECT table_name || ': ' || (xpath('/row/c/text()', query_to_xml(format('SELECT count(*) AS c FROM app.%I', table_name), false, true, '')))[1]::text FROM information_schema.tables WHERE table_schema = 'app' ORDER BY table_name"
RESTORED="$(docker exec "$NAME" psql -At -U lilly -d lilly_nails -c "$COUNTS")"
LIVE="$(docker compose --env-file api/.env exec -T db sh -c 'psql -At -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "$1"' _ "$COUNTS")"

echo "Respaldo: $DUMP"
echo "$RESTORED"
echo "Archivos de fotos restaurados: $(find "$TMP/uploads" -type f | wc -l)"
if [ "$RESTORED" = "$LIVE" ]; then
  echo "Restauración correcta: las cantidades coinciden con la base actual."
else
  echo "Las cantidades difieren de la base actual (puede haber datos nuevos desde el respaldo):"
  echo "$LIVE"
  exit 2
fi
