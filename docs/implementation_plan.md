# Plan de Implementación — `lilly.nails.05` (Base: `Agentes-Skills-work`)

- **Estado:** APROBADO · 2026-12-03 · versión 1
- **Versión:** 1
- **Fecha:** 2026-12-03
- **Documentos de entrada:**
  - [ESPEC-lilly-nails.md](file:///c:/Users/German/Desktop/German-Proyectos/lilly-nails/ESPEC-lilly-nails.md)
  - [lilly_nails_05_landing_page.html](file:///c:/Users/German/Desktop/German-Proyectos/lilly-nails/lilly_nails_05_landing_page.html)
- **Base metodológica y técnica:** [Agentes-Skills-work](file:///c:/Users/German/Desktop/German-Proyectos/agentes_skills/Agentes-Skills-work/AGENTS.md) (`db-guide 2026-11`, `api-guide 3.3`, `frontend-guide 2.4`, `storybook-guide 1.0`, skills `desarrollar-tarea` / `crear-entidad-db` / `crear-entidad-api` / `crear-entidad-front` / `componente-ui`, subagentes `analista` y `revisor`, hooks y `scripts/check-standards.mjs`).

---

## 1. Objetivo

Construir la aplicación web de **lilly.nails.05** (emprendimiento de manicura de Ayline en San Joaquín, Santiago) utilizando **`Agentes-Skills-work` como base estructural, arquitectónica y de calidad** de todo el repositorio:

1. **Sitio público** fiel en identidad visual, orden y contenido a [lilly_nails_05_landing_page.html](file:///c:/Users/German/Desktop/German-Proyectos/lilly-nails/lilly_nails_05_landing_page.html), alimentado desde PostgreSQL y configuración editable.
2. **Flujo de solicitud de cita** (componente único en modal y sección `#contacto`) que persiste en base de datos y abre WhatsApp de forma confiable incluso en iPhone / navegador interno de Instagram y aun si la API falla.
3. **Panel privado `/admin`** mobile-first para gestionar solicitudes, servicios, galería con procesamiento seguro de imágenes y configuración del negocio sin tocar código.

---

## 2. Contexto actual (análisis de solo lectura)

- **Repositorio destino:** `c:\Users\German\Desktop\German-Proyectos\lilly-nails` ya es un repo Git en rama `main` (`c491f6b Initial commit`) con `README.md`, más dos archivos sin trackear en la raíz: `ESPEC-lilly-nails.md` y `lilly_nails_05_landing_page.html`.
- **Entorno local detectado:** Node `v26.13.0`, Yarn `1.22.22`.
- **Estado de código:** vacío (proyecto greenfield). No hay `api/`, `app/`, migraciones ni `Agentes-Skills-work` instalado todavía.
- **Regla rectora (`ESPEC-lilly-nails.md` §0):** la especificación define **qué** construir; `Agentes-Skills-work` define **cómo** construirlo. Si hay choque con lo sugerido en la sección 8 de la especificación, **mandan las convenciones de `Agentes-Skills-work`** y se documenta el ajuste.

---

## 3. Contradicciones y alineaciones (`ESPEC-lilly-nails.md` vs `Agentes-Skills-work`)

| Tema | `ESPEC-lilly-nails.md` | Convención `Agentes-Skills-work` (manda) | Decisión adoptada |
|---|---|---|---|
| **Tablas y nombres en BD** | `services`, `gallery_items`, `booking_requests`, `settings`, `admin_users` | `db-guide` §2, §3, §13: schema `app`, negocio en **singular**, UUID, `created_at`/`updated_at NULL`/`deleted_at NULL` (soft delete), stored functions `RETURNS jsonb` (`SECURITY DEFINER` + `SET search_path`), auth en `app.users`, `app.refresh_tokens`, `app.token_blacklist`. `check-standards.mjs` (`SYNC001`) valida `app.users`. | Usar `app.users`, `app.refresh_tokens`, `app.token_blacklist` y tablas de negocio singulares: `app.service`, `app.gallery_item`, `app.booking_request`, `app.setting`. Todo acceso vía stored functions `jsonb`. |
| **Convención de rutas API** | REST puro: `GET /services`, `POST /bookings`, `/admin/{...}` | `api-guide` §15: verbos explícitos bajo `/api/v1/{recurso}` (`/getAll`, `/getById/:id`, `/upsert`, `/remove/:id`). | Usar verbos explícitos separando acceso público y privado: públicos (`/services/getPublic`, `/gallery/getPublic`, `/settings/getPublic`, `/bookings/createPublic`) y privados con `authenticate` + `authorize('admin')` (`/services/getAll`, `/upsert`, `/remove/:id`, etc.). |
| **Autenticación** | Hash Argon2/bcrypt, cookie `HttpOnly` + `Secure`, límite de intentos, logout | `api-guide` §12 y `frontend-guide` §11.1: `bcryptjs`, JWT access token en memoria + **refresh token rotatorio en cookie `HttpOnly`/`Secure`/`SameSite`**, `token_blacklist` en logout, `authLimiter`, sin `/register` público. | Adoptar el flujo estándar de `api-guide` §12 + `frontend-guide` §11.1. Cumple todos los requisitos de seguridad de la especificación. La cuenta inicial de Ayline se crea con script CLI `yarn db:seed-admin` leyendo `.env` (cero claves en código). |
| **Protección de rutas Front** | Panel privado `/admin` sin indexar | `frontend-guide` §13: **sin `middleware.ts`**; protección mediante `<AuthGuard roles={['admin']}>` y layouts por grupo de rutas. | Usar grupos `(public)` para la landing `/`, `(auth)` para `/admin/login` (`auth-layout`) y `(app)` para `/admin/*` (`app-shell` + `<AuthGuard roles={['admin']}>` + `robots: { index: false, follow: false }`). |
| **Estilos, íconos y UI** | Landing usa Tailwind CDN y FontAwesome 6 (`fa-sparkles` roto en free) | `frontend-guide` §4/§14 y `storybook-guide`: Tailwind v4 compilado, `shadcn/ui` (`--base radix --preset nova`), íconos Lucide, Atomic Design (`atoms`→`molecules`→`organisms`→`templates`→`pages`), Storybook + tests `play`, container queries (`@container`), sin colores hex sueltos (`FE007`). | Compilar Tailwind v4 con tokens de Lilly Nails en `globals.css` (con ajuste WCAG AA). Reemplazar FontAwesome por Lucide (corrige `fa-sparkles` con `Sparkles`) + SVG propios para WhatsApp e Instagram. |
| **Imágenes (HEIC + EXIF)** | Subir desde celular (JPG, PNG, WebP, HEIC ≤10 MB), corregir orientación, quitar GPS/EXIF, generar versiones optimizadas | No cubierto por el CRUD base de `api-guide` | Extender la API respetando capas: middleware `multer` (límite 10 MB, validación MIME/magic bytes) → controller → service → util `imageProcessor.ts` (`sharp` + soporte HEIC vía `heic-convert`/libvips, `.rotate()`, strip metadata, salida WebP `thumb` + `full`) → persistencia de ruta en `app.gallery_item` / `app.setting`. |
| **Despliegue** | VM Ubuntu con `pm2`, `Nginx`, `Cloudflare Tunnel`, puertos `127.0.0.1:3030/3031` | Guías incluyen `Dockerfile` y `docker-compose.yml` para desarrollo | Usar `docker-compose.yml` para PostgreSQL local en desarrollo; en Fase 3 entregar configuración de producción VM Ubuntu (`ecosystem.config.cjs`, plantilla `nginx.conf` con `X-Forwarded-Proto https`, `trust proxy` en Express para IP real de Cloudflare, scripts de respaldo/restauración). |

---

## 4. Cómo operará `Agentes-Skills-work` en todo el desarrollo

Cada fase del proyecto se ejecutará como una tarea formal bajo la skill **`desarrollar-tarea`**, con trazabilidad completa en `docs/tareas/<ID>/`:

```mermaid
flowchart LR
  A["Fase 0: Instalar Agentes-Skills-work en raíz"] --> B["Analista (solo lectura)"]
  B --> C["docs/tareas/ID/plan.md"]
  C --> D{"Aprobación explícita"}
  D -->|Sí| E["Implementación por capas: DB → API → UI/Storybook → Front"]
  E --> F["Verificación: check-standards + typecheck + lint + test + storybook"]
  F --> G["Revisor independiente (sin resumen del dev)"]
  G --> H["docs/tareas/ID/informe.md"]
```

- **Reglas inviolables activas desde Fase 0:**
  - `node scripts/check-standards.mjs` con **0 errores** en cada entrega (27 reglas: `DB001-DB008`, `MIG001`, `API001-API007`, `FE001-FE010`, `SYNC001`).
  - Hooks `.claude/hooks/` (`guard-bash.mjs`, `protect-files.mjs`, `stop-gate.mjs`) y CI `.github/workflows/standards.yml` intactos.
  - Ninguna capa se salta a otra (API: `router → controller → service → model → query`; Front: `page → functional → hook → store → service`; UI presentacional pura).
  - Código en inglés; textos visibles al usuario y mensajes de error de negocio (`RAISE EXCEPTION ... ERRCODE = 'APxxx'`) en español de Chile.

---

## 5. Plan de Implementación por Fases

### Fase 0 — `LILLY-000`: Bootstrap del Repositorio con `Agentes-Skills-work`
**Objetivo:** dejar `Agentes-Skills-work` instalado como base viva del repositorio y los esqueletos de `api/` y `app/` pasando todos los controles en verde.

1. **Instalar paquete `Agentes-Skills-work` en la raíz de `lilly-nails/`:**
   - Copiar `AGENTS.md`, `CLAUDE.md`, `.claude/` (`skills/`, `agents/`, `hooks/`, `settings.json`, `quality-gate.json`), `scripts/check-standards.mjs`, `.github/workflows/standards.yml`, `docs/guias/`, `docs/estandares/checklists/`.
   - Mover `ESPEC-lilly-nails.md` y `lilly_nails_05_landing_page.html` a `docs/referencia/` (tal como indica `ESPEC` §0).
   - Actualizar `AGENTS.md` → **Mapa del proyecto** (`api/`, `app/`, `api/migrations/`, módulos sensibles: `auth`, `bookings/createPublic`, `uploads`, `migrations`).
   - Configurar `.gitignore` incluyendo `.claude/.state/`, `.claude/settings.local.json`, `.env*`, `uploads/`, `node_modules/`, `.next/`, `dist/`.
   - Configurar `.claude/quality-gate.json` con los comandos reales (`check-standards.mjs`, `yarn --cwd api typecheck`, `yarn --cwd api test`, `yarn --cwd app typecheck`, `yarn --cwd app lint`, `yarn --cwd app test`).
2. **Inicializar proyecto `api/` (según `api-guide 3.3` §2-§14):**
   - Express + TypeScript + `pg` + `zod` + `pino` + `helmet` + `cors` + `express-rate-limit` + `cookie-parser` + `bcryptjs` + `jsonwebtoken` + `dbmate` + `vitest` + `supertest`.
   - Infraestructura base: `src/config/index.ts`, `src/utils/{logger,database,errors,dbError,sendResponse}.ts`, `src/middlewares/{requestLogger,rateLimiter,validateRequest,auth,errorHandler,notFound}.ts`, `src/interfaces/response.ts`, `src/app.ts`, `src/server.ts`, `.env.example`, `docker-compose.yml` (PostgreSQL 16 local).
   - Puerto por defecto `3031` en `127.0.0.1`, `app.set('trust proxy', 1)` configurable para Cloudflare Tunnel / Nginx.
3. **Inicializar proyecto `app/` (según `frontend-guide 2.4` §2-§8 y `storybook-guide 1.0`):**
   - Next.js (App Router) + TypeScript + Tailwind CSS v4 + `axios` + `zustand` + `jwt-decode` + `vitest` + `@testing-library/react`.
   - `shadcn/ui` (`--base radix --preset nova`) con alias `ui → @/components/ui/atoms`, más Storybook (`@storybook/nextjs-vite`, `addon-a11y`, `addon-vitest`, Playwright Chromium).
   - Tokens visuales de Lilly Nails en `src/app/globals.css` (paleta completa de `ESPEC` §3 + variantes accesibles WCAG AA, degradado de fondo 135°, sombras suaves y glassmorphism) + `next/font/google` (`Playfair Display`, `Poppins`, `Sacramento`) + `src/app/foundations.mdx`.
   - Utilidades base: `src/utils/{config,api,apiError}.ts`, `src/store/interfaces/response.interface.ts`, `.env.example`, puerto dev/start `3030`.
4. **Verificación y commit base:**
   - `node scripts/check-standards.mjs` → 0 errores.
   - Commit base en `main` para que `MIG001` y los hooks tengan referencia limpia.

---

### Fase 1 — `LILLY-001`: Sitio Público + Solicitud de Cita + WhatsApp Resiliente
**Objetivo:** cumplir los 4 criterios de aceptación de Fase 1 de `ESPEC-lilly-nails.md` §11 y corregir todos los puntos de §10.

#### 1.1 Capa BD (skill `crear-entidad-db`)
Migraciones en `api/migrations/` (todas con `-- migrate:up` / `-- migrate:down`, `SECURITY DEFINER`, `SET search_path = app, pg_temp`, `RETURNS jsonb`, soft delete):
- `001_initial_schema.sql`: `CREATE SCHEMA IF NOT EXISTS app;`, tabla `app.users` (`CHECK (role IN ('admin'))` o roles acordados) y funciones de gestión de usuarios.
- `002_auth_tokens.sql`: `app.refresh_tokens`, `app.token_blacklist` y funciones de autenticación (`db-guide` §13).
- `003_service.sql`: tabla `app.service` (`id`, `name`, `description`, `features jsonb`, `price_clp int`, `price_type` CHECK `'from'|'fixed'`, `price_unit`, `icon`, `featured`, `active`, `sort_order`, timestamps + `deleted_at`) y funciones `service_get_public`, `service_get_all`, `service_get_by_id`, `service_upsert`, `service_delete_by_id`.
- `004_gallery_item.sql`: tabla `app.gallery_item` (`id`, `title`, `subtitle`, `description`, `image_path`, `thumb_path`, `emoji`, `gradient_key`, `published`, `sort_order`, timestamps + `deleted_at`) y funciones `gallery_item_get_public`, `gallery_item_get_all`, `gallery_item_get_by_id`, `gallery_item_upsert`, `gallery_item_delete_by_id`.
- `005_booking_request.sql`: tabla `app.booking_request` (`id`, `client_name`, `service_id FK`, `service_name`, `style_ref`, `preferred_time`, `status` CHECK `'nueva'|'confirmada'|'realizada'|'cancelada'`, `confirmed_at`, `internal_note`, timestamps + `deleted_at`) y funciones `booking_request_create_public`, `booking_request_get_all`, `booking_request_get_by_fields` (filtro por estado), `booking_request_get_by_id`, `booking_request_upsert`, `booking_request_delete_by_id`.
- `006_setting.sql`: tabla `app.setting` (`id`, `key` único, `value jsonb`, `is_public boolean`, timestamps + `deleted_at`) y funciones `setting_get_public`, `setting_get_all`, `setting_upsert`.
- **Seed inicial idempotente** (`api/src/scripts/seedData.ts`, comando `yarn db:seed`): carga los 6 servicios exactos de `ESPEC` §4, los 8 ítems de galería con sus emojis/degradados/textos de la landing, y la configuración pública por defecto (teléfono de ejemplo marcado `PENDIENTE`, Instagram `@lilly.nails.05`, estado `"Disponible"`, etiqueta editable `"Tendencia actual"`, textos del hero y "Sobre Ayline").

#### 1.2 Capa API (skill `crear-entidad-api`)
Para cada entidad (`service`, `galleryItem`, `bookingRequest`, `setting`), los 10 archivos estándar (`interfaces/models`, `schemas`, `queries`, `models`, `services`, `controllers`, `routers`, registro en `routers/index.ts`, `tests/unit/services/*.test.ts`):
- **Endpoints públicos Fase 1:**
  - `GET /api/v1/services/getPublic` (sin auth) → lista de servicios activos ordenados por `sortOrder`.
  - `GET /api/v1/gallery/getPublic` (sin auth) → ítems publicados ordenados por `sortOrder`.
  - `GET /api/v1/settings/getPublic` (sin auth) → objeto con configuración pública (WhatsApp, Instagram, disponibilidad, textos editables, foto de perfil).
  - `POST /api/v1/bookings/createPublic` (sin auth, `bookingPublicLimiter` por IP real + validación Zod + campo trampa honeypot `website` que descarta bots silenciosamente) → guarda estado `'nueva'`, copia `serviceName` desde `app.service` para mantener historial íntegro, retorna 201.
- **Pruebas API:** unitarias de servicios + `dbError.test.ts` + integración Supertest de validación de solicitud, honeypot y rate limit.

#### 1.3 Sistema de Diseño UI + Storybook (skill `componente-ui`)
Construcción estricta en orden `tokens → atoms → molecules → organisms → templates → pages`, cada componente presentacional con historia `.stories.tsx` + tests `play` + historia `Mobile` (`390x844`):
- **Atoms:** variantes de `shadcn` (`button` píldora rosa y botón verde WhatsApp, `badge` "Más pedido" / "Disponible" / "Sin cupos", `card` redondeada con `soft-shadow`, `input`, `select`, `dialog`, `label`, `alert`), más atoms propios (`logo`, `spinner`, `brand-icon` para Lucide + SVG WhatsApp/Instagram).
- **Molecules:** `service-card` (nombre, descripción, features con `Sparkles`, precio formateado CLP, badge "Más pedido", botón "Elegir servicio"), `gallery-tile` (foto real WebP optimizada o tarjeta degradado+emoji), `trust-strip`, `profile-showcase-card` (tarjeta de perfil del hero con disponibilidad y etiqueta editable), `booking-form-fields` (**un único formulario** reutilizable para modal y `#contacto`, con chip removible para `styleRef` y aviso de confirmación por Ayline).
- **Organisms:** `public-navbar` (translúcida, anclas, Instagram, "Agendar Cita", menú móvil accesible), `hero-section`, `services-section`, `gallery-section` + `photo-lightbox-modal`, `about-section`, `contact-section`, `public-footer` (año automático), `booking-modal` (foco atrapado y cierre con `Escape` vía Radix Dialog).
- **Templates:** `public-landing-layout` (para `(public)`).

#### 1.4 Capa Frontend Pública (skill `crear-entidad-front`)
- Interfaces sincronizadas (`service.interface.ts`, `galleryItem.interface.ts`, `bookingRequest.interface.ts`, `setting.interface.ts`), services Axios, stores Zustand, hooks (`usePublicCatalog.hook.ts`, `useBookingRequest.hook.ts`).
- **Utilidad pura `src/utils/whatsapp.ts`** (testeable unitariamente):
  - Arma el mensaje exacto de `ESPEC` §5: `¡Hola Ayline! 🌸 Soy {nombre}. Quisiera consultar disponibilidad para *{servicio}*{ (estilo: X)}{ (preferencia: Y)}. ¿Tendrás horas disponibles? ✨`
  - **Estrategia anti-bloqueo iOS / Instagram WebView + tolerancia a fallos:** al enviar, valida campos (nombre obligatorio 2-60 chars, servicio activo obligatorio, preferencia ≤100), dispara `POST /bookings/createPublic` con `keepalive` / timeout acotado y navega/abre `https://wa.me/<phone>?text=<encoded>` de forma segura **aun cuando la API devuelva error o esté caída**. Si falla la carga inicial de la API, ofrece fallback de catálogo inicial o acceso directo a WhatsApp para no bloquear a la clienta.
- **Página pública `src/app/(public)/page.tsx`:** renderiza `<LandingPage />` con las 7 secciones exactas, SEO (`title: "lilly.nails.05 | Uñas & Manicura en San Joaquín"`, Open Graph, favicon) y verificación responsive desde `360px` sin scroll horizontal.
- **Correcciones `ESPEC` §10 verificadas:** teléfono en configuración, nombre obligatorio, fuente única de nombres de servicio entre tarjetas/selector/modal, reemplazo de `fa-sparkles`, disponibilidad desde configuración, etiqueta `"Tendencia 2026"` editable desde configuración.

---

### Fase 2 — `LILLY-002`: Autenticación y Panel Privado `/admin` (Mobile-First)
**Objetivo:** cumplir los 4 criterios de aceptación de Fase 2 de `ESPEC-lilly-nails.md` §11.

#### 2.1 Autenticación (BD + API + Front)
- **API:** `auth` completo (`POST /auth/login` con `authLimiter`, `POST /auth/refresh` leyendo cookie `HttpOnly` + `Secure` + `SameSite=Lax`, `POST /auth/logout` revocando refresh token y metiendo `jti` en `token_blacklist`, `GET /auth/me`). Errores `AP404`/`AP409` en login mapeados a `401` genérico (no revelar existencia de correo).
- **Seed de administradora:** script CLI `api/src/scripts/seedAdmin.ts` (`yarn db:seed-admin`) leyendo `ADMIN_EMAIL` y `ADMIN_PASSWORD` de entorno/argumento interactivo, guardando hash `bcrypt` en `app.users` con rol `'admin'`.
- **Front:** `auth.service.ts`, `auth.store.ts`, `useAuth.hook.ts`, `LoginForm` en `(auth)/admin/login/page.tsx` (`auth-layout`), `<AuthGuard roles={['admin']}>` y `AppShell` responsive (barra inferior móvil `tabBar` + `mobileHeader` en celular, `Sidebar` en escritorio) en `(app)/admin/layout.tsx` con `robots: { index: false, follow: false }`.

#### 2.2 Módulos del Panel `/admin` (BD + API + UI + Front)
Todos los endpoints protegidos con `authenticate` + `authorize('admin')`:
1. **Solicitudes (`/admin/bookings`):**
   - API: `GET /bookings/getAll`, `GET /bookings/getByFields?status=...`, `POST /bookings/upsert` (editar `status`, `confirmedAt`, `internalNote`), `DELETE /bookings/remove/:id`.
   - Front: lista de más nueva a más antigua, filtros por estado (`nueva`, `confirmada`, `realizada`, `cancelada`), cambio rápido de estado desde celular, fecha/hora confirmada, nota interna y borrado con diálogo de confirmación.
2. **Servicios (`/admin/services`):**
   - API: `GET /services/getAll`, `GET /services/getById/:id`, `POST /services/upsert`, `DELETE /services/remove/:id`.
   - Front: crear, editar (nombre, descripción, lista de características, precio CLP, tipo `desde`/`fijo`, unidad opcional, ícono Lucide), reordenar (`sortOrder`), activar/desactivar y marcar `"Más pedido"`. Al guardar, el sitio público refleja el cambio de inmediato sin recompilar.
3. **Galería e Imágenes (`/admin/gallery`):**
   - API: `GET /gallery/getAll`, `POST /gallery/upsert`, `DELETE /gallery/remove/:id`, y `POST /gallery/upload` (`multer` memoria ≤10 MB + validación real de tipo JPG/PNG/WebP/HEIC + `sharp` con `.rotate()` para orientación EXIF, eliminación total de metadatos/GPS y generación de WebP `thumb` ~480px y `full` ~1200px en `UPLOADS_DIR`).
   - Front: subida directa desde cámara/galería del celular, vista previa inmediata, título, subtítulo, descripción, emoji fallback, orden y publicar/ocultar.
4. **Configuración (`/admin/settings`):**
   - API: `GET /settings/getAll`, `POST /settings/upsert`, `POST /settings/uploadProfile` (mismo pipeline seguro de imagen).
   - Front: editar número de WhatsApp (con aviso visible si sigue en valor de ejemplo), usuario/URL de Instagram, estado `"Disponible"` / `"Sin cupos"`, etiqueta destacada del hero, textos del hero y "Sobre Ayline", y foto de perfil.

---

### Fase 3 — `LILLY-003`: Despliegue VM Ubuntu, Respaldos y Documentación
**Objetivo:** cumplir los 4 criterios de aceptación de Fase 3 de `ESPEC-lilly-nails.md` §11.

1. **Configuración de despliegue en `deploy/`:**
   - `deploy/pm2/ecosystem.config.cjs`: procesos `lilly-api` (`127.0.0.1:3031`) y `lilly-web` (`127.0.0.1:3030`), logs, reinicio automático y guía de `pm2 startup` + `pm2 save`.
   - `deploy/nginx/lilly-nails.conf`: server blocks para `lilly.gormeno.com` y `api-lilly.gormeno.com` (sin dominios hardcodeados en código; todo por `.env`), `X-Forwarded-Proto https`, `X-Real-IP`, `client_max_body_size 12m`, servicio estático seguro de `/uploads/` con cabeceras de caché y bloqueo de ejecución de scripts.
   - Guía de configuración de `Cloudflare Tunnel` (`cloudflared`) y verificación de puertos libres (`3030`/`3031`).
2. **Respaldo y restauración (`deploy/scripts/`):**
   - `backup.sh`: respaldo diario (cron) de PostgreSQL (`pg_dump` comprimido) + `tar.gz` de `uploads/` con retención configurable.
   - `restore.sh`: script guiado de restauración y procedimiento verificado de prueba de restauración.
3. **Documentación final:**
   - `README.md` completo en la raíz con arquitectura, instalación local, variables `.env.example`, comandos de migración/seed (`dbmate`, `yarn db:seed`, `yarn db:seed-admin`), ejecución de controles (`check-standards.mjs`, tests, Storybook) y despliegue en VM Ubuntu.

---

## 6. Requisitos, Criterios de Aceptación y Matriz de Pruebas

| ID | Criterio de aceptación verificable | Fase | Prueba que lo demuestra |
|---|---|---|---|
| `CA-1` | `node scripts/check-standards.mjs` retorna 0 errores sobre `api/`, `app/` y `api/migrations/`. | 0–3 | CI `.github/workflows/standards.yml` + `stop-gate.mjs` |
| `CA-2` | La landing pública muestra las 7 secciones en el orden y estilo visual de `lilly_nails_05_landing_page.html` sin scroll horizontal desde `360px` y con contraste WCAG AA. | 1 | Storybook `play` (`Mobile` 390px + `addon-a11y`) + Playwright E2E móvil (`360x740`) |
| `CA-3` | Servicios, galería y configuración pública se renderizan desde PostgreSQL (seed inicial de 6 servicios y 8 trabajos) y los nombres de servicio coinciden en tarjetas, selector y modal. | 1 | `api/tests/integration/public.test.ts` + `app/tests/unit/store/service.store.test.ts` |
| `CA-4` | El formulario único valida nombre (2–60 chars), servicio activo y preferencia (≤100), rechaza honeypot y aplica rate limit por IP real. | 1 | `api/tests/unit/services/bookingRequest.test.ts` + `api/tests/integration/public.test.ts` |
| `CA-5` | El armado del mensaje de WhatsApp sigue el formato exacto con/sin estilo de referencia y con/sin preferencia, y codifica correctamente caracteres/emojis. | 1 | `app/tests/unit/utils/whatsapp.test.ts` |
| `CA-6` | Al enviar una solicitud con la API activa, se guarda en BD con estado `nueva` y abre WhatsApp; con la API caída, **igualmente** abre WhatsApp sin bloquear a la clienta. | 1 | `app/tests/unit/functional/BookingForm.test.tsx` + Playwright E2E móvil |
| `CA-7` | Sin sesión válida, ningún endpoint privado devuelve datos (`401`) y `/admin/*` redirige a `/admin/login`. Login inválido responde `401` genérico y bloquea tras exceso de intentos. | 2 | `api/tests/integration/adminAuth.test.ts` + `app/tests/unit/store/auth.store.test.ts` |
| `CA-8` | Al editar un precio o disponibilidad en `/admin`, el cambio se refleja inmediatamente en la landing pública sin recompilar. | 2 | `api/tests/integration/adminCrud.test.ts` + Playwright E2E |
| `CA-9` | Subir una imagen JPG/PNG/WebP/HEIC (≤10 MB) con rotación EXIF y datos GPS produce archivos WebP correctamente orientados y sin metadatos EXIF/GPS; archivos >10 MB o inválidos se rechazan (`400`). | 2 | `api/tests/unit/utils/imageProcessor.test.ts` + `api/tests/integration/galleryUpload.test.ts` |
| `CA-10` | Ayline puede filtrar solicitudes por estado, actualizar estado/fecha confirmada/nota interna y borrar con confirmación desde vista móvil. | 2 | `app/tests/unit/store/bookingRequest.store.test.ts` + Storybook `play` |
| `CA-11` | `/admin/*` emite `noindex, nofollow`; la landing pública incluye título, meta descripción y Open Graph correctos. | 2 | `app/tests/unit/seo/metadata.test.ts` |
| `CA-12` | Despliegue HTTPS operativo, reinicio automático tras reboot de VM y prueba real de backup + restore documentada. | 3 | Checklist de verificación en `docs/tareas/LILLY-003/informe.md` |

---

## 7. Contratos a Sincronizar

- **BD (`jsonb_build_object` camelCase) ↔ API (`src/interfaces/models/*.ts`) ↔ Front (`src/store/interfaces/*.interface.ts`):**
  - `IService` (`id`, `name`, `description`, `features`, `priceClp`, `priceType`, `priceUnit`, `icon`, `featured`, `active`, `sortOrder`, `createdAt`, `updatedAt`)
  - `IGalleryItem` (`id`, `title`, `subtitle`, `description`, `imagePath`, `thumbPath`, `emoji`, `gradientKey`, `published`, `sortOrder`, `createdAt`, `updatedAt`)
  - `IBookingRequest` (`id`, `clientName`, `serviceId`, `serviceName`, `styleRef`, `preferredTime`, `status`, `confirmedAt`, `internalNote`, `createdAt`, `updatedAt`)
  - `ISetting` (`id`, `key`, `value`, `isPublic`, `createdAt`, `updatedAt`)
- **Schemas Zod (`api/src/schemas/*.ts`) ↔ Payloads Front (`I*UpsertPayload`).**
- **Roles (`SYNC001`):** `CHECK (role IN (...))` en `app.users` ↔ `UserRole` en `api/src/interfaces/response.ts` ↔ `UserRole` en `app/src/store/interfaces/response.interface.ts` ↔ `authorize(...)` ↔ `<AuthGuard roles={...}>`.

---

## 8. Riesgos y Mitigaciones

1. **Soporte HEIC en Windows/Linux:** las fotos de iPhone llegan en `.heic`. En Linux Ubuntu y Windows, `sharp` puede no incluir decodificador HEVC por licencia; se mitigará probando `heic-convert` como fallback antes de `sharp` para garantizar conversión confiable a WebP.
2. **Bloqueo de popups en Safari iOS y navegador interno de Instagram:** no abrir `window.open` tras un `await` largo. Se usará disparo de registro `keepalive` + navegación directa o timeout breve para que WhatsApp abra siempre en móvil.
3. **Contraste WCAG AA en tonos rosados:** `rose-accent` (`#F48FB1`) sobre blanco y texto blanco sobre rosado claro no cumplen 4.5:1 para texto pequeño. Se definirán tokens derivados más oscuros de la misma familia en `globals.css` validados con `@storybook/addon-a11y`.
4. **Número real de WhatsApp pendiente (`ESPEC` §12):** bloquea la publicación final en Fase 3, pero no impide completar Fases 0, 1 y 2 con valor de ejemplo editable desde `/admin/settings`.

---

## 9. Fuera de alcance (v1)

Pagos o abonos en línea, cuentas de clientas, agenda con bloqueo automático de horarios, envío automático de mensajes por WhatsApp/correo, múltiples profesionales y multi-idioma (`ESPEC` §2).

---

## 10. Preguntas abiertas antes de iniciar Fase 0

1. **Roles en `app.users` / `UserRole`:** para v1 solo existe Ayline (`admin`). ¿Prefieres definir `UserRole = 'admin'` (minimalista para v1) o mantener el trío estándar de las guías `'admin' | 'editor' | 'viewer'` para futura expansión sin tocar la migración `001`? *(Recomendado: `'admin' | 'editor' | 'viewer'`, restringiendo `/admin` a `['admin']`.)*
2. **Ubicación de los archivos de referencia:** `ESPEC` §0 indica que `ESPEC-lilly-nails.md` y `lilly_nails_05_landing_page.html` deben vivir en `docs/referencia/`. ¿Confirmas moverlos ahí durante Fase 0?
3. **Cadencia de aprobación:** siguiendo `desarrollar-tarea`, ¿quieres aprobar este plan maestro ahora para arrancar **Fase 0 (`LILLY-000`)** y luego detenernos al cierre de cada fase para validar antes de pasar a la siguiente?
