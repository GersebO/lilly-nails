# LILLY-000B — Puesta a punto en la VM Ubuntu

Estado: APROBADO · 2026-12-03 · versión 1
Versión: 1
Fecha: 2026-12-03
Documentos de entrada: `implementation_plan.md`, plan adaptado aprobado el 2026-12-03, `docs/tareas/LILLY-000/informe.md`

## Objetivo
Dejar la base de la Fase 0 verificada en esta VM y con una base de datos propia de Lilly, lista para empezar LILLY-001A sin tocar los otros proyectos.

## Contexto actual
- Fase 0 integrada en `main`. `check-standards` hoy: 0 errores.
- `api/` y `app/` sin `node_modules`: el resto de los controles no se ha corrido en Linux.
- `api/docker-compose.yml` usa PostgreSQL 16 en el puerto 5432, que ya ocupa otro proyecto.
- Guías: `db-guide 2026-11`, `api-guide 3.3`, `frontend-guide 2.4`, `storybook-guide 1.0`.

## Requisitos
| ID | Requisito |
|---|---|
| REQ-1 | Instalar dependencias con los lockfiles y dejar todos los controles y builds en verde en esta VM. |
| REQ-2 | Base propia: compose `lilly`, `postgres:18-alpine`, `127.0.0.1:5435`, base `lilly_nails`, usuario `lilly`, volumen `lilly_dbdata`. |
| REQ-3 | Script que genera los archivos de entorno con claves aleatorias, sin imprimirlas ni sobrescribir los existentes. |
| REQ-4 | Versionar el plan maestro y el plan adaptado dentro de `docs/`. |

## Criterios de aceptación
| ID | Criterio verificable | Requisito | Prueba que lo demuestra |
|---|---|---|---|
| CA-1 | `check-standards`, typecheck y tests de `api`; typecheck, lint y tests unitarios de `app` pasan. | REQ-1 | Comandos de `.claude/quality-gate.json` |
| CA-2 | `build` de `api` y `app`, `test:storybook` y `build-storybook` terminan sin errores. | REQ-1 | Salida de cada comando |
| CA-3 | Con los `.env` creados, el contenedor de Lilly queda `healthy` en `127.0.0.1:5435` y `GET /health` responde `db: connected`. | REQ-2 | `docker compose --env-file api/.env up -d --wait` y `curl http://127.0.0.1:3031/health` |
| CA-4 | El script no muestra claves, crea los archivos con permiso 600 y una segunda ejecución los conserva. | REQ-3 | Ejecución en una copia temporal del repo con salida revisada |
| CA-5 | Los contenedores y procesos pm2 de los otros proyectos siguen igual. | REQ-2 | `docker ps` y `pm2 list` antes y después |
| CA-6 | `git status` no muestra ningún archivo de entorno ni claves por subir. | REQ-3, REQ-4 | `git status`, revisión del diff |

## Cambios por capa
### Base de datos
- Sin migraciones.
- `docker-compose.yml` nuevo en la raíz; se elimina `api/docker-compose.yml`.

### API
- `api/.env.example`: puerto 5435 y usuario `lilly`. Sin cambios de código, salvo correcciones necesarias para que los controles pasen en Linux o Node 26.

### Frontend
- `app/.env.example`: agregar `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ALLOW_INDEXING`, `NEXT_PUBLIC_WHATSAPP_FALLBACK` (valor de ejemplo `56900000000`).

### Sistema de diseño (ui)
- Ninguno.

### Infraestructura y documentación
- `deploy/setup-env.sh`: crea `api/.env` y `app/.env.production` para `lilly.gormeno.com` y `api-lilly.gormeno.com` (dominios por argumento).
- `docs/implementation_plan.md` (movido) y `docs/plan-adaptado.md` (sin la IP local de la VM).
- `AGENTS.md`: mapa del proyecto con `docker-compose.yml` y `deploy/`.

## Pasos manuales
1. Cuando el agente avise: `bash deploy/setup-env.sh` en tu terminal.
2. Nada de sudo ni Cloudflare en esta tarea.

## Riesgos
- Los lockfiles se generaron en otro sistema: alguna dependencia nativa puede requerir ajuste.
- Chromium de Playwright en caché puede no coincidir; se descargaría el correcto en `~/.cache/ms-playwright`.
- `api/.env` queda con valores de producción. Para desarrollo local, el CORS se pasa como variable al ejecutar, sin editar el archivo.
- Si corregir un fallo exige tocar hooks, `quality-gate.json`, CI o una prueba existente, me detengo y pregunto.

## Fuera de alcance
- Migraciones, endpoints, componentes y landing.
- Nginx, pm2, Cloudflare, respaldos y la base `lilly_nails_dev` (se crea en LILLY-001A).

## Contradicciones detectadas (documentos vs código)
- `implementation_plan.md` §5 indica PostgreSQL 16; se usa 18, igual que el resto de la VM.

## Preguntas abiertas
- Ninguna.

## Desviaciones aprobadas durante la implementación
- Respecto del plan adaptado: `deploy/setup-env.sh` se adelanta de LILLY-003A a esta tarea, porque la base necesita `api/.env`. (Se aprueba junto con este plan.)
- Pedido por el usuario durante la implementación: el puerto por defecto de la base en `api/src/utils/config.ts` pasa de 5432 a 5435.
- Pedido por el usuario durante la implementación: `test:storybook` (parte de CA-2) queda pendiente para LILLY-001B, porque aún no hay historias.
