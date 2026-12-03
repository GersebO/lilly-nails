# LILLY-001B, 001C y 003A — Sitio público y publicación de prueba

Estado: APROBADO · 2026-12-03 · versión 1
Versión: 1
Fecha: 2026-12-03
Documentos de entrada: `docs/referencia/*`, `docs/implementation_plan.md` §5, `docs/plan-adaptado.md`

> Aprobación: instrucción del usuario "dale con los 3 primeros y publicarla ahí, ya creé la ruta del subdominio… no hay que alargarla tanto". Las tres tareas se hacen juntas, sin detenerse entre ellas, con una sola revisión al final.

## Objetivo
La landing completa con solicitud de hora por WhatsApp, publicada en `lilly.gormeno.com` como prueba.

## Requisitos y criterios de aceptación
| ID | Criterio verificable | Prueba |
|---|---|---|
| CA-1 | Componentes presentacionales con historia y pruebas `play`. | `yarn --cwd app test:storybook`, `build-storybook` |
| CA-2 | Las 7 secciones en el orden de la landing, sin scroll horizontal a 360 px. | `app/tests/e2e/mobile.mjs` |
| CA-3 | Mensaje de WhatsApp en el formato de ESPEC §5. | `tests/unit/utils/whatsapp.test.ts` |
| CA-4 | El formulario valida, guarda y abre WhatsApp; con la API caída igual lo abre. | `tests/unit/functional/BookingForm.test.tsx`, `mobile.mjs` |
| CA-5 | Título, descripción y Open Graph; sin indexar mientras sea prueba. | `tests/unit/utils/seo.test.ts` |
| CA-6 | Respaldo instalado, ejecutado y restaurado en un contenedor desechable. | `deploy/backup.sh`, `deploy/restore.sh --test` |
| CA-7 | `lilly-api` y `lilly-web` en pm2 y respondiendo en 3031 y 3030, sin cambios en los demás procesos. | `deploy/deploy.sh`, `pm2 list` |
| CA-8 | El límite de envíos usa la IP real y no se puede falsear desde la red local. | Prueba manual tras el paso `sudo` |

## Cambios
- **ui:** atoms, molecules, organisms y template público con historias.
- **front:** interfaces, services, stores, hooks, `LandingPage`, `BookingForm`, `utils/{whatsapp,bookingValidation,fallbackContent,seo,config}.ts`. Dependencia nueva: `radix-ui`.
- **api:** `scripts/setWhatsapp.ts` y script `db:set-whatsapp`.
- **deploy:** `ecosystem.config.cjs`, `deploy.sh`, `nginx-lilly.conf`, `setup-nginx.sh`, `backup.sh`, `restore.sh`, `export-backup.sh`, `set-whatsapp.sh`.
- **BD:** sin migraciones.

## Pasos manuales
`sudo bash deploy/setup-nginx.sh`; ruta `api-lilly.gormeno.com` en Cloudflare; `bash deploy/set-whatsapp.sh`.

## Riesgos
- La prueba en iPhone y en el navegador de Instagram solo se confirma en un teléfono.
- Con la API caída al cargar, se muestra contenido de respaldo incluido en el front.

## Fuera de alcance
Auth, panel `/admin`, subida de fotos.

## Desviaciones aprobadas durante la implementación
- (vacío al inicio)
