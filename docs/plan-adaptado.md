# Plan adaptado: lilly.nails.05, desarrollo y publicación en esta VM

## Context
`implementation_plan.md` (aprobado) se escribió pensando en Windows y en un repo vacío. Hoy el repo está en Linux (Ubuntu 24.04), en la VM que ya publica otras apps. Además pediste publicar Lilly igual que ellas (pm2, Nginx, túnel de Cloudflare) en `lilly.gormeno.com` y `api-lilly.gormeno.com`, sin tocar los otros proyectos, con base y usuario propios y sin exponer claves.

## ¿Es factible? Sí
- **Puertos 3030 y 3031: libres** (revisado hoy). 5435, para la base de Lilly, también.
- nginx, cloudflared, docker y `pm2-vboxuser` ya arrancan solos al reiniciar.
- GAZ ya tiene el patrón completo en `/home/vboxuser/apps/GAZ-HOJALATERIA/deploy/` (`setup-env.sh`, `deploy.sh`, `setup-nginx.sh`, `ecosystem.config.cjs`, `backup.sh`). Se copia y adapta.

## Estado real
- **Fase 0: terminada e integrada en `main`** (PR #1, revisor APROBADO según su informe).
- `node scripts/check-standards.mjs` hoy: 0 errores.
- **Sin verificar en esta máquina:** faltan los `node_modules`; no se han corrido typecheck, lint, tests ni Storybook.
- No hay migraciones, entidades, auth ni landing.

## Ajustes respecto del plan original
| Tema | Ajuste |
|---|---|
| PostgreSQL | Contenedor propio: proyecto compose `lilly`, `postgres:18-alpine`, `127.0.0.1:5435`, base `lilly_nails`, usuario `lilly`, volumen `lilly_dbdata` (5432–5434 son de otros) |
| `.env` | Los genera `deploy/setup-env.sh` con claves aleatorias, sin imprimirlas. Lo ejecutas tú |
| Pruebas contra BD | En una base aparte (`lilly_nails_dev`) dentro del contenedor de Lilly, nunca en la publicada |
| API caída | Respaldo en el front: `NEXT_PUBLIC_WHATSAPP_FALLBACK` y lista mínima de servicios |
| WhatsApp en iOS/Instagram | Validar, guardar sin esperar (axios `adapter: 'fetch'` + `keepalive`) y navegar a `wa.me` en el mismo gesto |
| `/uploads` | Los sirve Express (como GAZ), no Nginx desde el home. Revisar cabecera CORP en `securityHeaders.ts` |
| Next `output: 'standalone'` | pm2 ejecuta `.next/standalone/server.js`; el deploy copia `static` y `public` |
| Auth | `middlewares/auth.ts` no existe: se crea en Fase 2 |
| E2E móvil | Agregar `@playwright/test` en Fase 1 |

## Orden de trabajo
Cada tarea: `docs/tareas/<ID>/plan.md` → tu aprobación → rama → verificación → revisor → informe. Push, PR y merge los haces tú.

1. **LILLY-000B, puesta a punto:** instalar dependencias, compose y `.env.example` nuevos, correr todos los controles y builds, versionar `implementation_plan.md` en `docs/`.
2. **LILLY-001A, datos y API pública:** migraciones `001`–`006`, seed idempotente, endpoints `getPublic` y `bookings/createPublic` (Zod, honeypot, rate limit). Reutilizar `dbQuery`, `mapDbError`, `sendResponse`, `validateRequest`, `rateLimiter.ts`. Módulos sensibles: `migrations/`, `routers/bookingRequest.ts`.
3. **LILLY-001B, sistema de diseño:** componentes e historias con los tokens de `globals.css` y la landing de referencia.
4. **LILLY-001C, landing y solicitud:** stores, hooks, `utils/whatsapp.ts`, formulario único, SEO, respaldo sin API.
5. **LILLY-003A, publicación de prueba (adelantada):** archivos `deploy/`, número de WhatsApp de prueba y **respaldo instalado y probado**, para probar en un iPhone y en Instagram reales. No se entrega el enlace ni se reciben solicitudes reales sin eso.
6. **LILLY-002A, autenticación:** `auth`, `db:seed-admin` interactivo, login, `AuthGuard`.
7. **LILLY-002B, panel `/admin`:** solicitudes, servicios, galería (`multer`, `sharp`, `heic-convert`), configuración.
8. **LILLY-003B, entrega:** número de Ayline, limpieza de solicitudes de prueba, indexación activada, restauración repetida con fotos reales, README.

## Diseño de la publicación (LILLY-003A)
| Archivo | Contenido |
|---|---|
| `docker-compose.yml` (raíz) | La base propia descrita arriba; reemplaza `api/docker-compose.yml` |
| `deploy/setup-env.sh` | `umask 077`; crea `api/.env` y `app/.env.production` si no existen; `CORS_ALLOWED_ORIGINS=https://lilly.gormeno.com`; `NEXT_PUBLIC_API_URL=https://api-lilly.gormeno.com/api/v1`; dominios por argumento |
| `deploy/ecosystem.config.cjs` | Solo `lilly-api` (127.0.0.1:3031) y `lilly-web` (127.0.0.1:3030) |
| `deploy/deploy.sh` | Comprueba puertos, base, migraciones, build, `pm2 startOrReload` de ese archivo, `pm2 save`, health check |
| `deploy/nginx-lilly.conf` | Dos `server` en el puerto 80; IP real con `set_real_ip_from 127.0.0.1` (detalle abajo); `client_max_body_size 12m` en la API; `/health` no público |
| `deploy/setup-nginx.sh` | Escribe solo `sites-available/lilly` y su enlace; `nginx -t`; si falla, deshace; `reload` |
| `deploy/backup.sh`, `restore.sh`, `export-backup.sh` | Base y `uploads` en `~/backups/lilly`, con recuperación al prender la VM y copia cifrada para sacarla (detalle abajo) |
| `deploy/set-whatsapp.sh` | Cambia el número en la base y en el respaldo del front |

### IP real en Nginx
Dentro de cada `server` de Lilly (no afecta a los otros sitios; el módulo `realip` está disponible):

```nginx
set_real_ip_from 127.0.0.1;
real_ip_header   CF-Connecting-IP;
proxy_set_header X-Real-IP       $remote_addr;
proxy_set_header X-Forwarded-For $remote_addr;   # se sobrescribe, no se agrega
```

La cabecera solo se acepta si la conexión viene del túnel local; desde la red local (`la subred local`) se ignora. `X-Forwarded-Proto` se condiciona igual, con un `map` propio sobre `$realip_remote_addr`. En Express, `TRUST_PROXY=1` y la API solo en `127.0.0.1`.

**Prueba:** pedir a la API por la IP de la VM (`<IP-VM>`, con `Host: api-lilly.gormeno.com`) cambiando un `CF-Connecting-IP` falso: el contador del límite de envíos debe seguir bajando como un mismo visitante.

### Número de WhatsApp: dónde se cambia
Vive en dos lugares, y ninguno está en git:

| Lugar | Uso |
|---|---|
| Base de Lilly, `app.setting` (número de WhatsApp) | El que usa el sitio normalmente. Desde LILLY-002B también se edita en `/admin/settings` |
| `app/.env.production`, `NEXT_PUBLIC_WHATSAPP_FALLBACK` | Solo si la API está caída. Requiere recompilar el front |

- **Un solo comando para ambos:** `bash deploy/set-whatsapp.sh`. Pide el número (formato `569XXXXXXXX`), actualiza la base y esa línea, recompila el front y recarga solo `lilly-web`.
- El seed deja el valor de ejemplo `56900000000` y nunca pisa un número ya cambiado.
- **En LILLY-003A** pones tu número de prueba. **Antes de entregar el enlace** corres el mismo comando con el de Ayline y confirmas el destino desde un teléfono.
- Mientras sea prueba, el sitio queda sin indexar (`NEXT_PUBLIC_ALLOW_INDEXING=false`). Tu número será visible para quien conozca la dirección.
- Cambiarlo solo en el panel no actualiza el número de respaldo: usa también el comando.

### Respaldo (instalado y probado en LILLY-003A)
- `backup.sh --install` agrega a tu crontab, sin sudo y conservando las líneas existentes, una ejecución `@reboot` y una revisión cada hora.
- Cada ejecución respalda solo si no hay un respaldo válido posterior a las 04:00 más recientes. Así, si la VM estaba apagada o suspendida, se recupera al prenderla (como máximo en una hora).
- Espera a que la base de Lilly esté lista, usa `flock` para no duplicarse, escribe en archivo temporal, usa permisos privados y guarda 14 días.
- **Prueba de restauración:** `restore.sh --test` restaura el último respaldo en una base y carpeta temporales dentro de lo de Lilly, compara conteos y las elimina. No toca la base publicada.
- **Prueba de recuperación:** ejecutar sin respaldo vigente (carpeta de prueba) debe crearlo; ejecutar de nuevo debe omitirlo. La confirmación final es apagar y prender la VM cuando te convenga.

### Copia fuera de la VM
Los respaldos en `~/backups/lilly` se pierden si se daña el disco de la VM, y contienen datos de clientas.

1. En la VM, en tu terminal: `bash deploy/export-backup.sh`. Empaqueta el último respaldo y lo cifra con `gpg`; te pide una frase de clave, que guardas fuera de la VM y no escribes en el chat.
2. Desde tu equipo anfitrión (PowerShell, si es Windows), en la misma red:
   `scp "vboxuser@<IP-VM>:backups/lilly/export/*.gpg" .`
   SSH está activo en la VM. La IP puede cambiar si el router la reasigna.
3. Guarda el archivo en un segundo lugar (disco externo o tu Drive; ya va cifrado).
4. Para abrirlo: `gpg -o lilly.tar -d <archivo>.gpg` (en Windows, con Gpg4win).

Hazlo al menos una vez por semana y comprueba la primera copia descifrándola. Esta copia es manual; automatizarla queda fuera de este plan.

### Protección de lo existente
No se editan `devapps`, `gaz` ni `luvij`; no se tocan sus contenedores, volúmenes ni procesos; nada de `pm2 restart all`, `docker compose down -v` ni `prune`. `pm2 save` guarda la lista completa de procesos, así que antes se comprueba que todos estén `online`.

**Claves:** nunca se muestran ni se leen; `.env*` ya está en `.gitignore`; no se ejecuta `docker compose config` (las imprime); el token del túnel no se abre.

## Lo que haces tú a mano
**Antes de empezar**
1. Aprobar el plan de cada tarea; al terminar, push, PR y merge.

**Publicación de prueba (LILLY-003A); el agente no despliega**

2. `bash deploy/setup-env.sh`
3. `bash deploy/deploy.sh` (sin sudo; ya estás en el grupo `docker`)
4. `bash deploy/set-whatsapp.sh` con tu número de prueba.
5. **Sudo, una vez:** `sudo bash deploy/setup-nginx.sh` en tu propia terminal. No hace falta `pm2 startup`: ya está habilitado.
6. `bash deploy/backup.sh --install`, `bash deploy/backup.sh` y `bash deploy/restore.sh --test`. Sacar la primera copia fuera de la VM.
7. **Cloudflare, solo después del paso 6:** Zero Trust → Networks → Tunnels → tu túnel actual → Public Hostnames → agregar, sin modificar los existentes:
   - `lilly.gormeno.com` → HTTP → `127.0.0.1:80`
   - `api-lilly.gormeno.com` → HTTP → `127.0.0.1:80`

   El DNS se crea solo. Si ya existe un registro con ese nombre, avísame antes de reemplazarlo.
8. Probar por datos móviles, en iPhone y en el navegador de Instagram.

**Antes de entregar el enlace (LILLY-003B)**

9. Crear la administradora (disponible tras LILLY-002A): `yarn --cwd api db:seed-admin` en tu terminal.
10. `bash deploy/set-whatsapp.sh` con el número de Ayline; borrar las solicitudes de prueba; activar la indexación y redesplegar.
11. Repetir respaldo, restauración de prueba y copia externa; apagar y prender la VM cuando no afecte a los otros sitios.

## Riesgos
- HEIC de iPhone: factible con `heic-convert`, sin probar aún.
- `cacheComponents: true` (Next 16) puede exigir `Suspense` en el panel.
- Cambiar de dominio requiere recompilar el front.
- El número de respaldo puede quedar desfasado si solo se cambia en el panel.
- Una VM apagada deja el sitio fuera de línea: antes de recibir solicitudes reales conviene que quede encendida.
- Todos los sitios comparten la VM (hoy ~4,9 GB de RAM disponible): compilar consume memoria.

## Verificación
- `node scripts/check-standards.mjs`; typecheck y tests de `api`; typecheck, lint y tests de `app`; Storybook si cambia UI.
- Local: `curl http://127.0.0.1:3031/health`; `curl -H "Host: lilly.gormeno.com" http://127.0.0.1/`.
- Público: HTTPS en ambos dominios, CORS solo desde el front, límite de envíos por IP real.
- Los otros sitios responden igual antes y después de recargar Nginx.
- Fase 1: flujo móvil a 360 px con la API activa y apagada. Fase 2: 401 sin sesión, precio visible sin recompilar, foto sin EXIF/GPS.

## Siguiente paso al aprobar
Empezar LILLY-000B.
