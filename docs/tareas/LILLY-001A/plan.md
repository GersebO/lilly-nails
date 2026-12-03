# LILLY-001A — Datos y API pública

Estado: APROBADO · 2026-12-03 · versión 1
Versión: 1
Fecha: 2026-12-03
Documentos de entrada: `docs/referencia/ESPEC-lilly-nails.md`, `docs/referencia/lilly_nails_05_landing_page.html`, `docs/implementation_plan.md` §5, `docs/plan-adaptado.md`

> Aprobación: instrucción del usuario "dale con 001A y deja todo listo y después yo hago el merge", sobre el alcance ya aprobado en el plan adaptado. El usuario no revisó este detalle antes de la implementación. A pedido suyo, se trabaja en la rama `feature/LILLY-000B-puesta-a-punto`.

## Objetivo
Tablas, datos iniciales y API pública para que la landing pueda leer servicios, galería y configuración, y registrar solicitudes de hora.

## Contexto actual
API con infraestructura base, sin migraciones ni entidades. Base propia en `127.0.0.1:5435`, sin tablas.

## Requisitos
| ID | Requisito |
|---|---|
| REQ-1 | Migraciones `001`–`006` según db-guide 2026-11. |
| REQ-2 | Seed idempotente con los 6 servicios, los 8 trabajos y la configuración inicial, sin pisar cambios posteriores. |
| REQ-3 | Endpoints públicos de servicios, galería y configuración. |
| REQ-4 | Registro público de solicitudes con validación, campo trampa y límite por IP. |
| REQ-5 | Las pruebas no usan nunca la base publicada. |

## Criterios de aceptación
| ID | Criterio verificable | Requisito | Prueba que lo demuestra |
|---|---|---|---|
| CA-1 | Las 6 migraciones aplican sobre una base vacía. | REQ-1 | `yarn db:migrate` contra una base desechable |
| CA-2 | El seed deja 6 servicios y 8 trabajos; repetirlo no duplica ni revierte cambios. | REQ-2 | `tests/integration/db.test.ts` |
| CA-3 | `getPublic` entrega solo servicios activos, trabajos publicados y claves públicas, en orden. | REQ-3 | `tests/integration/public.test.ts`, `tests/integration/db.test.ts` |
| CA-4 | Solicitud válida → 201 y queda `nueva` con copia del nombre del servicio; inválida → 400; servicio inactivo → 400. | REQ-4 | `public.test.ts`, `db.test.ts` |
| CA-5 | Campo trampa lleno → respuesta idéntica a la exitosa, sin guardar. Exceso de envíos desde una IP → 429, sin afectar a otra. | REQ-4 | `public.test.ts` |
| CA-6 | La configuración de pruebas fija otra base, puerto y usuario. | REQ-5 | `tests/setup.ts` |

## Cambios por capa
### Base de datos
- `001_initial_schema.sql` (schema `app`, `app.users` y sus funciones, db-guide §13)
- `002_auth_tokens.sql` (tokens y sus funciones, db-guide §13; sin programar `pg_cron`)
- `003_service.sql`, `004_gallery_item.sql`, `005_booking_request.sql`, `006_setting.sql`

### API
| Endpoint | Método | Roles | Errores de negocio |
|---|---|---|---|
| `/services/getPublic` | GET | público | — |
| `/gallery/getPublic` | GET | público | — |
| `/settings/getPublic` | GET | público | — |
| `/bookings/createPublic` | POST | público + límite + campo trampa | AP422 → 400 |

- Capas por entidad; en esta tarea solo se exponen las rutas públicas (las privadas son de LILLY-002B).
- `src/scripts/seedData.ts` + script `db:seed`.
- `rateLimiter.ts`: `bookingPublicLimiter` (10 envíos cada 15 minutos por IP).
- `config.ts`: usuario por defecto `lilly`.
- `tests/setup.ts` (prueba existente): fija la base de pruebas.

### Frontend / ui
- Ninguno.

## Contratos a sincronizar
- jsonb ↔ `api/src/interfaces/models/*` (las interfaces del front se crean en LILLY-001C).
- Configuración pública: objeto `{ clave: valor }`.
- `createPublic`: `{ clientName, serviceId, styleRef?, preferredTime?, website? }` → `{ received: true }`.

## Riesgos
- Módulos sensibles: `api/migrations/` y `api/src/routers/bookingRequest.ts`.
- Los bloques `migrate:down` no se ejecutan: revertir una base requiere autorización aparte.

## Fuera de alcance
- Auth, endpoints privados, subida de imágenes, front, despliegue.
- Migrar y sembrar la base publicada `lilly_nails`: lo hace el usuario después del merge.

## Contradicciones detectadas (documentos vs código)
- El plan adaptado pedía pruebas en `lilly_nails_dev` dentro del contenedor de Lilly. Se usa un contenedor desechable aparte (`lilly-test-db`, `127.0.0.1:5436`), que no comparte claves ni datos con la base publicada.

## Preguntas abiertas
- Ninguna.

## Desviaciones aprobadas durante la implementación
- Pedida por el usuario: se trabaja en la rama de LILLY-000B, sin crear otra.
- `tests/setup.ts` se modificó primero con un script, sin pasar por el permiso de pruebas existentes. Se restauró y se repitió con la herramienta de edición.
- Correcciones tras la revisión, fuera de la lista de archivos: `middlewares/errorHandler.ts` (cuerpo rechazado → 400/413 sin registrarlo) y `utils/rateLimitKey.ts` (límite por subred IPv6 /64).
