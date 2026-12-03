#!/usr/bin/env bash
# Cambia el número de WhatsApp en la base y en el respaldo del sitio, y vuelve a publicar
# el sitio. El número no queda en git.
# Uso: bash deploy/set-whatsapp.sh
set -euo pipefail
cd "$(dirname "$0")/.."

read -rp "Número de WhatsApp (569XXXXXXXX): " PHONE
PHONE="${PHONE//[+ ]/}"
[[ "$PHONE" =~ ^569[0-9]{8}$ ]] || { echo "Formato inválido: deben ser 11 dígitos que empiecen con 569"; exit 1; }

WHATSAPP_PHONE="$PHONE" yarn --cwd api --silent db:set-whatsapp

KEY=NEXT_PUBLIC_WHATSAPP_FALLBACK
if grep -q "^$KEY=" app/.env.production; then
  sed -i "s/^$KEY=.*/$KEY=$PHONE/" app/.env.production
else
  echo "$KEY=$PHONE" >> app/.env.production
fi

bash deploy/deploy.sh --front
echo "Número actualizado. Confírmalo desde un teléfono."
