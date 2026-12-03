#!/usr/bin/env bash
# Empaqueta y cifra el último respaldo para sacarlo de la VM. Pide una frase de clave:
# guárdala fuera de la VM, sin ella el archivo no se puede abrir.
# Uso: bash deploy/export-backup.sh
set -euo pipefail
DEST="${LILLY_BACKUP_DIR:-$HOME/backups/lilly}"
DUMP="$(ls -1 "$DEST"/db-*.sql.gz 2>/dev/null | tail -1 || true)"
[ -n "$DUMP" ] || { echo "No hay respaldos en $DEST"; exit 1; }
TS="${DUMP##*/db-}"
TS="${TS%.sql.gz}"

umask 077
mkdir -p "$DEST/export"
OUT="$DEST/export/lilly-$TS.tar.gpg"
GPG_TTY="$(tty)"
export GPG_TTY
tar -C "$DEST" -cf - "db-$TS.sql.gz" "uploads-$TS.tar.gz" | gpg --symmetric --cipher-algo AES256 --no-symkey-cache -o "$OUT"

echo "Creado: $OUT"
echo "Desde tu equipo, en la misma red:"
echo "  scp \"$USER@$(hostname -I | awk '{print $1}'):${OUT#"$HOME"/}\" ."
echo "Para abrirlo:  gpg -o lilly.tar -d lilly-$TS.tar.gpg"
