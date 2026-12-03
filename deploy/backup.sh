#!/usr/bin/env bash
# Respaldo de la base y las fotos de Lilly en ~/backups/lilly. Guarda 14 días.
# Respalda solo si no hay un respaldo válido posterior a las 04:00 más recientes, así
# una VM que estaba apagada a esa hora se pone al día al prenderla.
# Uso: bash deploy/backup.sh              respalda si corresponde
#      bash deploy/backup.sh --force      respalda siempre
#      bash deploy/backup.sh --install    programa al encender y cada hora
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
DEST="${LILLY_BACKUP_DIR:-$HOME/backups/lilly}"

if [ "${1:-}" = "--install" ]; then
  CMD="/usr/bin/env bash $ROOT/deploy/backup.sh >> $HOME/backups/lilly.log 2>&1"
  mkdir -p "$HOME/backups"
  CURRENT="$(crontab -l 2>/dev/null || true)"
  {
    printf '%s\n' "$CURRENT" | grep -vF "$ROOT/deploy/backup.sh" | grep -v '^$' || true
    echo "@reboot $CMD"
    echo "17 * * * * $CMD"
  } | crontab -
  echo "Programado: al encender la VM y cada hora."
  exit 0
fi

umask 077   # contiene datos personales
mkdir -p "$DEST"
exec 9>"$DEST/.lock"
flock -n 9 || exit 0

LAST_DUE="$(date -d 'today 04:00' +%s)"
[ "$(date +%s)" -ge "$LAST_DUE" ] || LAST_DUE="$(date -d 'yesterday 04:00' +%s)"
if [ "${1:-}" != "--force" ]; then
  for f in "$DEST"/db-*.sql.gz; do
    # El archivo de la base se escribe al final: su presencia marca un respaldo completo
    [ -f "$f" ] && [ "$(stat -c %Y "$f")" -ge "$LAST_DUE" ] && exit 0
  done
fi

compose() { docker compose --env-file api/.env "$@"; }

# Tras encender la VM, Docker y la base pueden tardar
for i in $(seq 1 60); do
  compose exec -T db sh -c 'pg_isready -h 127.0.0.1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' >/dev/null 2>&1 && break
  [ "$i" = 60 ] && { echo "$(date -Is) la base de Lilly no responde: sin respaldo"; exit 1; }
  sleep 5
done

TS="$(date +%F_%H%M%S)"
trap 'rm -f "$DEST/db-$TS.sql.gz.tmp" "$DEST/uploads-$TS.tar.gz.tmp"' EXIT
mkdir -p api/uploads
compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB"' | gzip > "$DEST/db-$TS.sql.gz.tmp"
gzip -t "$DEST/db-$TS.sql.gz.tmp"
tar -czf "$DEST/uploads-$TS.tar.gz.tmp" -C api uploads
mv "$DEST/uploads-$TS.tar.gz.tmp" "$DEST/uploads-$TS.tar.gz"
mv "$DEST/db-$TS.sql.gz.tmp" "$DEST/db-$TS.sql.gz"
find "$DEST" -maxdepth 1 -type f \( -name 'db-*.sql.gz*' -o -name 'uploads-*.tar.gz*' \) -mtime +14 -delete
echo "$(date -Is) respaldo $TS listo en $DEST"
