# Informe — LILLY-000B — Puesta a punto en la VM Ubuntu

Estado final: LISTA PARA REVISIÓN
Rama: `feature/LILLY-000B-puesta-a-punto`
Plan: `docs/tareas/LILLY-000B/plan.md` (versión 1, aprobado 2026-12-03)

## Resumen
La base de la Fase 0 quedó verificada en esta VM. Lilly tiene su propia base PostgreSQL 18 (`lilly-db-1`, `127.0.0.1:5435`, volumen `lilly_dbdata`) y un script que genera los archivos de entorno sin mostrar claves. No se desplegó nada.

**Pendiente:** `test:storybook` queda para LILLY-001B, porque todavía no hay historias.

## Criterios de aceptación
| ID | Resultado | Evidencia |
|---|---|---|
| CA-1 | ✅ | check-standards 0 errores; API tipos y 8/8 pruebas; front tipos, lint y 4/4 pruebas |
| CA-2 | ⚠️ Parcial | `build` de API y front y `build-storybook` OK. `test:storybook` falla con "No test files found": **pendiente para LILLY-001B** |
| CA-3 | ✅ | `lilly-db-1` healthy; `GET /health` responde `db: connected` |
| CA-4 | ✅ | Copia temporal: sin claves en la salida, permiso 600, segunda ejecución conserva los archivos |
| CA-5 | ✅ | `docker ps` (sin Lilly) y `pm2 list` (nombre, estado, reinicios) sin diferencias antes y después de crear la base |
| CA-6 | ✅ | `git status` sin archivos de entorno; solo se versionan los `.env.example` |

## Commits
- `a545e06` LILLY-000B: infra — base propia de Lilly en 5435 y script de entorno
- `f5550ef` LILLY-000B: docs — plan maestro, plan adaptado y plan de la tarea
- `e8fc26f` LILLY-000B: api — puerto por defecto de la base 5435
- Más el commit de este informe.

## Archivos modificados
| Capa | Archivo | Acción |
|---|---|---|
| Infra | `docker-compose.yml` | nuevo |
| Infra | `api/docker-compose.yml` | eliminado |
| Infra | `deploy/setup-env.sh` | nuevo |
| API | `api/.env.example`, `api/src/utils/config.ts` | modificado |
| Front | `app/.env.example` | modificado |
| Docs | `AGENTS.md` | modificado |
| Docs | `docs/implementation_plan.md` (antes en la raíz, sin versionar), `docs/plan-adaptado.md`, `docs/tareas/LILLY-000B/*` | nuevo |

## Verificación ejecutada
| Comando | Proyecto | Resultado |
|---|---|---|
| `node scripts/check-standards.mjs` | raíz | 0 errores, 0 avisos |
| `yarn typecheck` · `yarn test` · `yarn build` | api | OK · 8 pasan · OK |
| `yarn typecheck` · `yarn lint` · `yarn test:unit` | app | OK · OK · 4 pasan |
| `yarn build` · `yarn build-storybook` | app | OK · OK (avisos de Vite sobre `use client`) |
| `yarn test:storybook` | app | **Falla**: no hay historias |

## Revisión independiente
**Veredicto: APROBADO.** Sin hallazgos críticos ni importantes. Hallazgos menores, todos sin corregir:

| Hallazgo | Propuesta |
|---|---|
| `api/src/utils/config.ts`: el usuario por defecto sigue siendo `lilly_nails_user`; la base usa `lilly` | LILLY-001A |
| `docs/implementation_plan.md`: enlaces `file:///c:/Users/...` rotos, que versionan un nombre de usuario y rutas locales | Limpiar antes del push, si lo apruebas |
| `docs/plan-adaptado.md`: "(`la subred local`)" mal formateado | LILLY-001A |
| Las pruebas cargan `api/.env`, que apunta a la base `lilly_nails` de producción | LILLY-001A: las de integración deben fijar `lilly_nails_dev` |

Límite señalado por el revisor en CA-5: no tuvo la foto previa y solo comprobó estado y tiempo activo; la comparación antes/después la hizo el desarrollador.

## Desviaciones del plan
- `deploy/setup-env.sh` adelantado desde LILLY-003A (aprobado con el plan).
- Puerto por defecto 5432 → 5435 en `config.ts` (pedido por el usuario).
- `test:storybook` diferido a LILLY-001B (pedido por el usuario que quede anotado).
- Las dependencias se instalaron antes de aprobar este plan, porque el control de cierre fallaba sin ellas. Se respetaron los lockfiles y no cambió ningún archivo versionado.

## Incidencias durante la implementación
- La primera versión de `setup-env.sh` usaba temporales no ignorados por git. Se corrigió antes del commit.
- Tras la primera prueba de `/health`, la API de prueba quedó escuchando en 3031. Se identificó como propia y se detuvo.

## Pruebas existentes modificadas
- Ninguna.

## Pendientes y riesgos para quien integra
- `test:storybook`: pendiente para LILLY-001B.
- `lilly-db-1` queda corriendo (reinicio `unless-stopped`), sin tablas.
- `api/.env` tiene valores de producción; para desarrollo local, pasar `CORS_ALLOWED_ORIGINS` como variable al ejecutar.
- Sin respaldo hasta LILLY-003A: no cargar datos reales antes.

## Decisiones que necesita tomar el usuario
- Hacer push, PR y merge de la rama.
- Decidir si se limpian los enlaces locales de `docs/implementation_plan.md` antes del push.
