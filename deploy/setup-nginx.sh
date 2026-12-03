#!/usr/bin/env bash
# Instala el sitio en nginx como archivo aparte.
# Uso: sudo bash deploy/setup-nginx.sh [dominio-front] [dominio-api]
set -euo pipefail
cd "$(dirname "$0")"
DOMAIN="${1:-lilly.gormeno.com}"
API_DOMAIN="${2:-api-lilly.gormeno.com}"
for d in "$DOMAIN" "$API_DOMAIN"; do
  [[ "$d" =~ ^[a-z0-9.-]+$ ]] || { echo "Dominio inválido: $d"; exit 1; }
done
[ "$(id -u)" = 0 ] || { echo "Ejecuta con sudo"; exit 1; }
F=/etc/nginx/sites-available/lilly
L=/etc/nginx/sites-enabled/lilly

[ -f "$F" ] && cp "$F" "$F.bak"
sed -e "s/__API_DOMAIN__/$API_DOMAIN/" -e "s/__DOMAIN__/$DOMAIN/" nginx-lilly.conf > "$F"
ln -sfn "$F" "$L"
if ! nginx -t; then
  if [ -f "$F.bak" ]; then cp "$F.bak" "$F"; else rm -f "$L" "$F"; fi
  echo "Configuración rechazada: se deshizo el cambio."
  exit 1
fi
systemctl reload nginx
sleep 1
curl -s -o /dev/null -w "$DOMAIN (local): %{http_code}\n" -H "Host: $DOMAIN" http://127.0.0.1/
curl -s -o /dev/null -w "$API_DOMAIN (local): %{http_code}\n" -H "Host: $API_DOMAIN" http://127.0.0.1/api/v1/services/getPublic
echo "En Cloudflare deben existir las rutas $DOMAIN y $API_DOMAIN → HTTP 127.0.0.1:80"
