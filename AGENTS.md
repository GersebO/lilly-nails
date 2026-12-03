# Instrucciones para agentes de IA

Este proyecto sigue los estándares del equipo. Léelos antes de cambiar una capa:

| Guía | Versión | Capa |
|---|---|---|
| `docs/guias/db-guide.md` | 2026-11 | PostgreSQL: schema `app`, stored functions jsonb, soft delete, errores SQLSTATE |
| `docs/guias/api-guide.md` | 3.3 | Node.js + Express + TypeScript: router → controller → service → model → query |
| `docs/guias/frontend-guide.md` | 2.4 | Next.js + Zustand + Axios: page → functional → hook → store → service |
| `docs/guias/storybook-guide.md` | 1.0 | Sistema de diseño en atomic design con Storybook |

## Cómo trabajar
- **Todo desarrollo nuevo usa la skill `desarrollar-tarea`:** analizar → plan → **esperar aprobación** → implementar → verificar → revisión independiente → informe.
- Skills por capa: `crear-entidad-db`, `crear-entidad-api`, `crear-entidad-front`, `componente-ui`.
- Subagentes: `analista` (solo lectura, antes de planificar) y `revisor` (revisión independiente al final).
- Checklists de revisión: `docs/estandares/checklists/`.

## Reglas que no se rompen
1. **Ninguna capa se salta a otra** (API: el service nunca importa express, el controller nunca toca la BD. Front: el functional nunca importa un service, el store nunca importa React, `ui` nunca usa store).
2. **Migraciones:** nunca editar una ya integrada; los cambios van en una migración nueva con el siguiente número.
3. **BD:** funciones `RETURNS jsonb` con `SECURITY DEFINER` + `SET search_path = app, pg_temp`; errores con `RAISE EXCEPTION ... USING ERRCODE = 'APxxx'`; prohibido `EXCEPTION WHEN OTHERS`; soft delete.
4. **Contratos sincronizados:** jsonb ↔ interface API ↔ schema Zod ↔ interface front; `UserRole` igual en BD, API y front.
5. **Código en inglés; textos visibles al usuario en español.**
6. **Nunca:** push, merge, despliegues, migraciones contra bases no locales, leer o editar `.env`, modificar hooks / `quality-gate.json` / `check-standards.mjs` / workflows de CI, debilitar una prueba para que pase.

## Verificación
- Raíz: `node scripts/check-standards.mjs` (0 errores).
- API: `yarn --cwd api typecheck` · `yarn --cwd api test`.
- API contra BD real: `TEST_DB=1 yarn --cwd api test`, con un PostgreSQL desechable, recién migrado y vacío, en `127.0.0.1:5436` (usuario y base `lilly_test`; clave en `api/tests/setup.ts`). Nunca contra la base de Lilly.
- Datos iniciales: `yarn --cwd api db:seed` (idempotente).
- Front: `yarn --cwd app typecheck` · `yarn --cwd app lint` · `yarn --cwd app test` · `yarn --cwd app build-storybook` (si tocaste ui).

## Mapa del proyecto
- Especificación y referencia visual: `docs/referencia/ESPEC-lilly-nails.md` y `docs/referencia/lilly_nails_05_landing_page.html`
- API: `api/` (puerto local/producción `127.0.0.1:3031`)
- Front: `app/` (puerto local/producción `127.0.0.1:3030`)
- Migraciones: `api/migrations/` (gestionadas con `dbmate`)
- Tareas (planes e informes): `docs/tareas/<ID>/`
- Plan maestro y plan adaptado a la VM: `docs/implementation_plan.md` y `docs/plan-adaptado.md` (si difieren, manda el adaptado)
- Base de datos propia: `docker-compose.yml` (proyecto `lilly`, PostgreSQL 18 en `127.0.0.1:5435`)
- Scripts de la VM: `deploy/` (los que generan secretos o despliegan los ejecuta una persona)
- La VM aloja otros proyectos: no tocar sus contenedores, procesos pm2, sitios Nginx ni bases
- Módulos sensibles (requieren aprobación explícita para tocarlos):
  - `api/src/middlewares/auth.ts`, `api/src/services/auth.ts`, `api/src/routers/auth.ts`
  - `api/src/routers/bookingRequest.ts` (endpoint público + rate limit + honeypot)
  - `api/src/utils/imageProcessor.ts` (validación y sanitización EXIF/GPS de imágenes)
  - `api/migrations/` (nunca modificar migraciones ya integradas en `main`)
  - `.claude/`, `scripts/check-standards.mjs`, `.github/workflows/standards.yml`
