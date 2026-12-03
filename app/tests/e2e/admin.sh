#!/usr/bin/env bash
# Recorrido del panel en un entorno desechable: base en 127.0.0.1:5436, API en 3041 y sitio
# en 3040. No toca la base, la API ni el sitio publicados.
# Uso: bash app/tests/e2e/admin.sh
set -euo pipefail
cd "$(dirname "$0")/../../.."
ROOT="$PWD"
TMP="$(mktemp -d)"
DB=lilly-test-db
PIDS=()
cleanup() {
  for pid in "${PIDS[@]:-}"; do [ -n "$pid" ] && kill "$pid" 2>/dev/null || true; done
  docker rm -f -v "$DB" >/dev/null 2>&1 || true
  rm -rf "$TMP"
}
trap cleanup EXIT

for port in 3040 3041 5436; do
  if ss -ltn | awk '{print $4}' | grep -qE ":$port\$"; then echo "El puerto $port está ocupado"; trap - EXIT; exit 1; fi
done

echo "== Base desechable"
docker run -d --name "$DB" -p 127.0.0.1:5436:5432 -e POSTGRES_USER=lilly_test -e POSTGRES_DB=lilly_test \
  -e POSTGRES_PASSWORD=test-password postgres:18-alpine >/dev/null
for i in $(seq 1 60); do
  docker exec "$DB" pg_isready -h 127.0.0.1 -U lilly_test >/dev/null 2>&1 && break
  [ "$i" = 60 ] && exit 1
  sleep 1
done

# Variables completas y ejecución fuera de api/: nunca se lee la configuración publicada
export NODE_ENV=development API_HOST=127.0.0.1 API_PORT=3041 API_VERSION=v1 TRUST_PROXY=1
export DB_HOST=127.0.0.1 DB_PORT=5436 DB_NAME=lilly_test DB_USER=lilly_test DB_PASSWORD=test-password DB_SSL=false
export DATABASE_URL="postgres://lilly_test:test-password@127.0.0.1:5436/lilly_test?sslmode=disable"
export JWT_ACCESS_SECRET=e2e-access-secret-min-32-characters JWT_REFRESH_SECRET=e2e-refresh-secret-min-32-characters
export CORS_ALLOWED_ORIGINS=http://localhost:3040 RATE_LIMIT_MAX_REQUESTS=1000 UPLOADS_DIR="$TMP/uploads"
export E2E_EMAIL=admin@prueba.cl E2E_PASSWORD=clave-de-prueba-e2e

( cd "$TMP" && "$ROOT/api/node_modules/.bin/dbmate" --no-dump-schema --migrations-dir "$ROOT/api/migrations" up >/dev/null )
echo "== API de prueba"
( cd api && yarn --silent tsc --outDir .cli )
( cd "$TMP" && node "$ROOT/api/.cli/scripts/seedData.js" >/dev/null \
  && node -e 'const s=require(process.argv[1]);s.saveAdmin(process.env.E2E_EMAIL,process.env.E2E_PASSWORD).then(()=>require(process.argv[2]).default.end())' \
    "$ROOT/api/.cli/scripts/seedAdmin" "$ROOT/api/.cli/utils/database" )
( cd "$TMP" && exec node "$ROOT/api/.cli/server.js" >"$TMP/api.log" 2>&1 ) &
PIDS+=($!)

echo "== Sitio de prueba"
export NEXT_PUBLIC_API_URL=http://localhost:3041/api/v1 NEXT_PUBLIC_SITE_URL=http://localhost:3040
( cd app && NODE_ENV=production yarn --silent next build >"$TMP/build.log" 2>&1 ) || { tail -30 "$TMP/build.log"; exit 1; }
( cd app && NODE_ENV=production exec node_modules/.bin/next start -H 127.0.0.1 -p 3040 >"$TMP/web.log" 2>&1 ) &
PIDS+=($!)
curl -fsS --retry 30 --retry-delay 1 --retry-connrefused -o /dev/null http://127.0.0.1:3040/admin/login
curl -fsS --retry 30 --retry-delay 1 --retry-connrefused -o /dev/null http://127.0.0.1:3041/health

echo "== Recorrido"
# Una solicitud de ejemplo, enviada como lo hace el sitio
SERVICE_ID="$(curl -fsS http://127.0.0.1:3041/api/v1/services/getPublic | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>process.stdout.write(JSON.parse(s).data[0].id))')"
curl -fsS -o /dev/null --data-urlencode "clientName=Camila Prueba" --data-urlencode "serviceId=$SERVICE_ID" http://127.0.0.1:3041/api/v1/bookings/createPublic
( cd app && SITE_URL=http://localhost:3040 node tests/e2e/admin.mjs ) || { tail -20 "$TMP/api.log"; exit 1; }
