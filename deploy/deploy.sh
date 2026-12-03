#!/usr/bin/env bash
# Publica lilly.nails.05: base, migraciones, compilación y PM2. Solo toca los procesos lilly-*.
# Uso: bash deploy/deploy.sh            todo
#      bash deploy/deploy.sh --front    solo recompila el sitio y recarga lilly-web
# Requiere haber corrido antes: bash deploy/setup-env.sh
set -euo pipefail
cd "$(dirname "$0")/.."

ONLY_FRONT=""
[ "${1:-}" = "--front" ] && ONLY_FRONT=1

for f in api/.env app/.env.production; do
  [ -f "$f" ] || { echo "Falta $f: ejecuta primero bash deploy/setup-env.sh"; exit 1; }
done

# Un puerto ocupado solo es aceptable si lo usa el propio proceso de Lilly
check_port() {
  local port="$1" name="$2"
  if ss -ltn | awk '{print $4}' | grep -qE ":$port\$" && ! pm2 pid "$name" | grep -qE '^[1-9]'; then
    echo "El puerto $port está ocupado por otro programa. No se publica."
    exit 1
  fi
}
check_port 3030 lilly-web
check_port 3031 lilly-api

# Todo se compila aparte (carpeta build/, fuera de git) y recién al final se reemplaza lo que
# está corriendo: si una compilación falla, el sitio sigue como estaba.
rm -rf build/api.new build/web.new
mkdir -p build

if [ -z "$ONLY_FRONT" ]; then
  echo "== Base de datos de Lilly"
  mkdir -p api/uploads
  docker compose --env-file api/.env up -d --wait

  echo "== API"
  ( cd api && yarn install --frozen-lockfile && yarn db:migrate && yarn tsc --outDir ../build/api.new )
fi

echo "== Sitio"
# El número de respaldo del sitio toma el que esté vigente en la base
CURRENT_PHONE="$(curl -fsS --max-time 5 http://127.0.0.1:3031/api/v1/settings/getPublic 2>/dev/null \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const p=JSON.parse(s).data.whatsappPhone;if(/^569\d{8}$/.test(p)&&p!=="56900000000")process.stdout.write(p)}catch{}})' || true)"
if [ -n "$CURRENT_PHONE" ]; then
  export NEXT_PUBLIC_WHATSAPP_FALLBACK="$CURRENT_PHONE"
fi
( cd app && yarn install --frozen-lockfile && yarn build )
# La salida standalone no incluye los archivos estáticos
cp -r app/.next/standalone build/web.new
cp -r app/.next/static build/web.new/.next/static
cp -r app/public build/web.new/public

echo "== Reemplazo"
swap() { # carpeta_nueva carpeta_en_uso copia_anterior
  rm -rf "$3"
  if [ -d "$2" ]; then mv "$2" "$3"; fi
  mv "$1" "$2"
}
[ -n "$ONLY_FRONT" ] || swap build/api.new api/dist build/api.old
swap build/web.new build/web build/web.old

echo "== PM2"
# Si lilly-web venía de otra carpeta, PM2 no cambia la ruta al recargar: se vuelve a crear
if pm2 pid lilly-web | grep -qE '^[1-9]' && [ "$(readlink -f "/proc/$(pm2 pid lilly-web | head -1)/cwd")" != "$(readlink -f build/web)" ] \
  && [ "$(readlink -f "/proc/$(pm2 pid lilly-web | head -1)/cwd")" != "$(readlink -f build/web.old)" ]; then
  pm2 delete lilly-web
fi
if [ -n "$ONLY_FRONT" ]; then
  pm2 startOrReload deploy/ecosystem.config.cjs --only lilly-web --update-env
else
  pm2 startOrReload deploy/ecosystem.config.cjs --update-env
fi

echo "== Comprobación"
if [ -z "$ONLY_FRONT" ]; then
  curl -fsS --retry 20 --retry-delay 1 --retry-connrefused http://127.0.0.1:3031/health; echo
fi
curl -fsS --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null -w "sitio: %{http_code}\n" http://127.0.0.1:3030/

# pm2 save guarda la lista completa: solo si todos los procesos de la VM están en línea
if pm2 jlist | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const bad=JSON.parse(s.slice(s.indexOf("[{"))).filter(p=>p.pm2_env.status!=="online").map(p=>p.name);if(bad.length){console.log("Procesos que no están en línea: "+bad.join(", "));process.exit(1)}})'; then
  pm2 save
else
  echo "No se guardó la lista de PM2. Revísalo y ejecuta: pm2 save"
  exit 1
fi
echo "Publicado en 127.0.0.1:3030 (sitio) y 127.0.0.1:3031 (API)."
