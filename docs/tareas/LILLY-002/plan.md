# LILLY-002A y 002B — Panel /admin

Estado: APROBADO · 2026-12-03 · versión 1
Aprobación: el usuario aprobó este plan en modo plan.


## Context
El sitio público ya está publicado y todo quedó integrado en `main`. Ahora quieres el panel para que Ayline vea las solicitudes y cambie teléfono, precios, textos y fotos desde el celular, sin tocar código (ESPEC §6; criterios de Fase 2 en §11).

La base ya está lista: las tablas y funciones de usuarios, sesiones, solicitudes, servicios, galería y configuración existen (migraciones `001`–`006`). **No se necesita ninguna migración.** Falta la API privada, el login y las pantallas.

## Qué va a poder hacer Ayline
| Pantalla | Acciones |
|---|---|
| `/admin/login` | Entrar con correo y contraseña; cerrar sesión |
| Solicitudes | Verlas de la más nueva a la más antigua, filtrar por estado, cambiar estado, fecha confirmada y nota, borrar con confirmación, botón para escribirle |
| Servicios | Crear, editar precios y textos, ordenar, activar o desactivar, marcar "Más pedido" |
| Mi negocio | Número de WhatsApp, Instagram, "Disponible / Sin cupos", textos del inicio y de "Sobre Ayline", foto de perfil |
| Galería | Subir fotos desde el celular, título y descripción, orden, publicar u ocultar |

Nota: las solicitudes guardan nombre, servicio y preferencia, no el teléfono de la clienta (ella escribe por WhatsApp). El botón "escribirle" no es posible; queda fuera.

## Entrega en 3 bloques, de corrido
Rama `feature/LILLY-002-panel` desde `main`. Cada bloque se prueba, se publica en esta VM y queda con commits locales. No me detengo entre bloques. Push, PR y merge los haces tú.

### Bloque 1: acceso (002A)
- **Publicación más segura (antes que nada):** `deploy/deploy.sh` compila aparte y cambia al final, para que un error no deje el sitio caído. Además toma el número de WhatsApp actual desde la API local para el respaldo del front, así lo que cambie Ayline no queda desfasado tras publicar.
- **API** (siguiendo `api-guide` §12–13): `utils/jwt.ts`, entidad `user` (queries, model), `services/auth.ts`, `middlewares/auth.ts` (`authenticate`, `authorize`), `routers/auth.ts` (`login`, `refresh`, `logout`, `me`).
  - Access token de 15 min en memoria; refresh en cookie `HttpOnly` + `Secure` + `SameSite=Strict`, con rotación y detección de reuso.
  - Límite de intentos por IP (`authLimiter` con `utils/rateLimitKey.ts`); error siempre genérico.
  - Limpieza diaria de tokens vencidos (`app.auth_tokens_cleanup`).
- **Cuenta:** `scripts/seedAdmin.ts` (`yarn db:seed-admin`): pide correo y contraseña (oculta, mínimo 10) en tu terminal. El mismo comando sirve para cambiar la contraseña, y cierra las sesiones abiertas.
- **Front** (`frontend-guide` §11–18): interface, service, store y hook de auth, `registerAuthHandlers` de `utils/api.ts`, `LoginForm`, `AuthGuard`, plantillas `auth-layout` y `app-shell` (barra inferior en celular), `/admin` sin indexar. Dependencia: `jwt-decode`.

### Bloque 2: solicitudes, servicios y datos del negocio (002B)
- **API:** rutas privadas con `authenticate` + `authorize('admin')`: `getAll`, `getByFields`, `upsert`, `remove` para solicitudes; `getAll`, `upsert`, `remove` para servicios; `getAll`, `upsert` para configuración. Se agregan a los routers y capas existentes.
- La configuración se valida **por clave** (solo las conocidas, con la forma que usa el sitio; WhatsApp `569XXXXXXXX`), para que un dato mal escrito no rompa la página.
- **Front y UI:** las tres pantallas con componentes presentacionales, historias y pruebas; aviso si el número sigue siendo el de ejemplo.

### Bloque 3: fotos
- **API:** `multer` (en memoria, máx. 10 MB), `utils/imageProcessor.ts`: valida el contenido real (JPG, PNG, WebP, HEIC con `heic-convert`), límite de píxeles, una foto a la vez; `sharp` endereza, **borra metadatos y ubicación** y genera WebP de 480 y 1200 px con nombre aleatorio.
- `/uploads` servido por Express, con `Cross-Origin-Resource-Policy: same-site` solo ahí (hoy `same-origin` impediría que el sitio muestre las fotos).
- **Front:** subida desde cámara o galería, vista previa, publicar u ocultar; foto de perfil en el sitio y foto grande en el detalle de la galería.

## Módulos sensibles (aprobar este plan autoriza tocarlos)
`api/src/middlewares/auth.ts`, `services/auth.ts`, `routers/auth.ts` (nuevos), `routers/bookingRequest.ts` (se le agregan rutas privadas; la pública no cambia), `utils/imageProcessor.ts` (nuevo), `middlewares/securityHeaders.ts` y `rateLimiter.ts`. Migraciones: ninguna.

## Lo que haces tú
1. Cuando te avise (fin del bloque 1), en tu terminal: `cd ~/apps/lilly-nails && yarn --cwd api db:seed-admin`. No escribas la contraseña en el chat.
2. Probar desde el celular: entrar, cambiar un precio, el teléfono y subir una foto de iPhone.
3. Al final: push, PR y merge.

Sin `sudo` ni cambios en Cloudflare: Nginx ya deja pasar `/api/` y `/uploads/` (hasta 12 MB).

## Límites
- No hay "olvidé mi contraseña": se restablece con el comando.
- Sin sesión por 7 días, pide entrar de nuevo.
- No toco otros proyectos, sus contenedores, procesos ni Nginx; no leo ni muestro `.env` ni claves.
- El número de Ayline, activar Google y la entrega del enlace quedan para LILLY-003B.

## Riesgos
- Las fotos HEIC de iPhone son la parte menos probada y consumen memoria; se prueban con una imagen de ejemplo y luego con la tuya.
- `cacheComponents` de Next 16 puede exigir ajustes en las rutas del panel.
- Cambiar una prueba o un archivo protegido hará que el control te pida permiso.

## Verificación
- `node scripts/check-standards.mjs`; tipos y pruebas de `api` (incluidas las de base real en un contenedor desechable en `127.0.0.1:5436`); tipos, lint, pruebas y Storybook de `app`.
- Pruebas de permisos: sin sesión toda ruta privada responde 401; token cerrado o refresh reutilizado no sirve; exceso de intentos bloquea.
- Imágenes: una foto rotada con GPS sale derecha y sin metadatos; archivo falso o mayor a 10 MB se rechaza.
- Recorrido en celular (360 px): entrar, cambiar un precio y verlo en el sitio sin recompilar, cambiar el estado de una solicitud, subir una foto. Se hace contra una base desechable, no contra la publicada.
- Después de publicar: sitio y API por HTTPS, 401 sin sesión, otros procesos sin cambios, respaldo incluye las fotos y restauración de prueba.
- Revisión independiente (`revisor`) del acceso antes de publicarlo y otra al final; informe en `docs/tareas/LILLY-002/`.
