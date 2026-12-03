# LILLY-000 — Bootstrap del repositorio con Agentes-Skills-work

Estado: APROBADO · 2026-12-03 · versión 1
Versión: 1
Fecha: 2026-12-03
Documentos de entrada: `docs/referencia/ESPEC-lilly-nails.md`, `docs/referencia/lilly_nails_05_landing_page.html`

## Objetivo
Instalar el paquete de estándares `Agentes-Skills-work` como base de todo el repositorio `lilly-nails` e inicializar los esqueletos funcionales de `api/` (Express + TypeScript + dbmate + Vitest) y `app/` (Next.js + TypeScript + Tailwind v4 + shadcn/ui + Zustand + Axios + Vitest + Storybook) con los tokens de identidad visual de `lilly.nails.05` listos y 0 errores en `scripts/check-standards.mjs`.

## Contexto actual
Repositorio Git limpio en `main` (`c491f6b Initial commit`). Proyecto nuevo; sigue las versiones vigentes de las guías (`db-guide 2026-11`, `api-guide 3.3`, `frontend-guide 2.4`, `storybook-guide 1.0`).

## Requisitos
| ID | Requisito |
|---|---|
| REQ-1 | Instalar `Agentes-Skills-work` en la raíz (`AGENTS.md`, `CLAUDE.md`, `.claude/`, `scripts/check-standards.mjs`, `.github/workflows/standards.yml`, `docs/guias/`, `docs/estandares/checklists/`) y mover las referencias a `docs/referencia/`. |
| REQ-2 | Configurar `.gitignore` y `.claude/quality-gate.json` con los comandos reales de `api/` y `app/`. |
| REQ-3 | Inicializar `api/` según `api-guide 3.3` (infraestructura base: config, logger pino, pool + `dbQuery`, `mapDbError`, errores `AppError`, `sendResponse`, middlewares de seguridad, CORS, rate limit, requestLogger, validateRequest, errorHandler, notFoundHandler, `app.ts`, `server.ts`, `docker-compose.yml`, `.env.example`, puerto `3031`). |
| REQ-4 | Inicializar `app/` según `frontend-guide 2.4` y `storybook-guide 1.0` (Next.js App Router, Tailwind v4 con tokens WCAG AA de Lilly Nails en `globals.css`, fuentes `Playfair Display` + `Poppins` + `Sacramento`, `shadcn/ui` `--base radix`, utilidades `config.ts`/`api.ts`/`apiError.ts`, interfaces base `response.interface.ts`, Vitest y Storybook configurado con `foundations.mdx`, puerto `3030`). |
| REQ-5 | Sincronizar `UserRole = 'admin' | 'editor' | 'viewer'` entre API y Frontend (`SYNC001`). |

## Criterios de aceptación
| ID | Criterio verificable | Requisito | Prueba que lo demuestra |
|---|---|---|---|
| CA-1 | Dado el repositorio inicializado, cuando se ejecuta `node scripts/check-standards.mjs`, entonces retorna 0 errores y detecta `api` y `front`. | REQ-1, REQ-2, REQ-5 | `node scripts/check-standards.mjs` |
| CA-2 | Dado `api/`, cuando se ejecutan `yarn --cwd api typecheck` y `yarn --cwd api test`, entonces compilan sin errores y pasan los tests de `mapDbError` y `/health`. | REQ-3 | `api/tests/unit/utils/dbError.test.ts`, `api/tests/integration/health.test.ts` |
| CA-3 | Dado `app/`, cuando se ejecutan `yarn --cwd app typecheck`, `yarn --cwd app lint`, `yarn --cwd app test:unit` y `yarn --cwd app build-storybook`, entonces todos pasan sin errores. | REQ-4 | `app/tests/unit/utils/apiError.test.ts`, `yarn --cwd app build-storybook` |
| CA-4 | Dado `UserRole` en API y Front, ambos declaran exactamente `admin | editor | viewer`. | REQ-5 | Regla automática `SYNC001` en `scripts/check-standards.mjs` |

## Cambios por capa
### Base de datos
- Sin migraciones de entidades en Fase 0 (las migraciones `001` a `006` se crean en Fase 1 `LILLY-001`).
- `api/docker-compose.yml` con PostgreSQL 16 local para desarrollo.

### API
- Infraestructura base (`api/package.json`, `api/tsconfig.json`, `api/vitest.config.ts`, `api/.env.example`, `api/src/utils/*`, `api/src/middlewares/*`, `api/src/interfaces/*`, `api/src/routers/index.ts`, `api/src/app.ts`, `api/src/server.ts`, `api/tests/unit/utils/dbError.test.ts`, `api/tests/integration/health.test.ts`).

### Frontend
- Infraestructura base (`app/package.json`, `app/tsconfig.json`, `app/next.config.ts`, `app/vitest.config.ts`, `app/.env.example`, `app/src/app/globals.css`, `app/src/app/layout.tsx`, `app/src/app/page.tsx`, `app/src/utils/{config,api,apiError}.ts`, `app/src/store/interfaces/response.interface.ts`, `app/tests/unit/utils/apiError.test.ts`).

### Sistema de diseño (ui)
- Configuración de `shadcn/ui` (`components.json`, `src/lib/utils.ts`), Storybook (`.storybook/{main.ts,preview.tsx,docs-page.tsx}`, `src/raw.d.ts`), `src/components/ui/foundations.mdx` y `src/components/ui/fixtures/{controls.ts,lilly.ts}`.

## Contratos a sincronizar
- `ApiResponse` (`api/src/interfaces/response.ts`) ↔ `IDataResponse` (`app/src/store/interfaces/response.interface.ts`)
- `UserRole = 'admin' | 'editor' | 'viewer'` en API y Frontend

## Riesgos
- Compatibilidad de versiones entre Next.js, Tailwind v4, Vitest y Storybook `@storybook/nextjs-vite` en Node 26 / Windows. Se verificará ejecutando `typecheck`, `lint`, `test:unit` y `build-storybook`.

## Fuera de alcance
- Entidades de negocio, migraciones SQL, endpoints CRUD, vistas de la landing y panel `/admin` (corresponden a Fases 1 y 2).

## Contradicciones detectadas (documentos vs código)
- Documentadas en el plan maestro aprobado (tablas en singular y `app.users`, verbos explícitos en API, JWT + cookie refresh `HttpOnly`, `AuthGuard` sin `middleware.ts`, Tailwind v4 + shadcn/ui + Lucide + Storybook).

## Preguntas abiertas
- Ninguna (plan aprobado por el usuario).

## Desviaciones aprobadas durante la implementación
- (vacío al inicio)
