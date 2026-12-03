#!/usr/bin/env bash
# Genera api/.env y app/.env.production con claves aleatorias, sin mostrarlas.
# No sobrescribe archivos existentes.
# Uso: bash deploy/setup-env.sh [dominio-front] [dominio-api]
set -euo pipefail
cd "$(dirname "$0")/.."

DOMAIN="${1:-lilly.gormeno.com}"
API_DOMAIN="${2:-api-lilly.gormeno.com}"
for d in "$DOMAIN" "$API_DOMAIN"; do
  [[ "$d" =~ ^[a-z0-9.-]+$ ]] || { echo "Dominio inválido: $d"; exit 1; }
done

secret() { node -e "process.stdout.write(require('crypto').randomBytes($1).toString('hex'))"; }
umask 077

# Se escribe en un temporal (ignorado por git) y se renombra:
# un fallo a medias no deja un archivo incompleto
API_TMP=api/.env.tmp.local
APP_TMP=app/.env.tmp.local
trap 'rm -f "$API_TMP" "$APP_TMP"' EXIT

if [ -e api/.env ]; then
  echo "api/.env ya existe: se conserva."
else
  DB_PASSWORD="$(secret 24)"
  JWT_ACCESS_SECRET="$(secret 64)"
  JWT_REFRESH_SECRET="$(secret 64)"
  cat > "$API_TMP" <<ENV
NODE_ENV=production
API_NAME=lilly-nails-api
API_HOST=127.0.0.1
API_PORT=3031
API_VERSION=v1
TRUST_PROXY=1

DB_HOST=127.0.0.1
DB_PORT=5435
DB_NAME=lilly_nails
DB_USER=lilly
DB_PASSWORD=$DB_PASSWORD
DB_POOL_MAX=10
DB_SSL=false
DATABASE_URL=postgres://lilly:$DB_PASSWORD@127.0.0.1:5435/lilly_nails?sslmode=disable

JWT_ACCESS_SECRET=$JWT_ACCESS_SECRET
JWT_REFRESH_SECRET=$JWT_REFRESH_SECRET
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
JWT_ISSUER=lilly-nails-api

CORS_ALLOWED_ORIGINS=https://$DOMAIN

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=600

UPLOADS_DIR=uploads
ENV
  mv "$API_TMP" api/.env
  echo "Creado api/.env"
fi

if [ -e app/.env.production ]; then
  echo "app/.env.production ya existe: se conserva."
else
  cat > "$APP_TMP" <<ENV
NEXT_PUBLIC_API_URL=https://$API_DOMAIN/api/v1
NEXT_PUBLIC_SITE_URL=https://$DOMAIN
NEXT_PUBLIC_ALLOW_INDEXING=false
NEXT_PUBLIC_WHATSAPP_FALLBACK=56900000000
ENV
  mv "$APP_TMP" app/.env.production
  echo "Creado app/.env.production ($DOMAIN)"
fi
