# Informe — LILLY-001B, 001C y 003A — Sitio público y publicación de prueba

Estado final: PUBLICADA como prueba en `lilly.gormeno.com` y `api-lilly.gormeno.com` · LISTA PARA REVISIÓN
Rama: `feature/LILLY-001BC-003A-sitio`
Plan: `plan.md` (versión 1, 2026-12-03)

> El plan se dio por aprobado con la instrucción "dale con los 3 primeros y publicarla ahí"; el usuario no revisó su detalle antes de implementar.

## Criterios de aceptación
| ID | Resultado | Evidencia |
|---|---|---|
| CA-1 | ✅ | `yarn --cwd app test` (unitarias y Storybook): 56 pasan; `build-storybook` correcto |
| CA-2 | ✅ | `yarn --cwd app test:e2e` a 360 px |
| CA-3 | ✅ | `whatsapp.test.ts` |
| CA-4 | ✅ | `BookingForm*.test.tsx`, `bookingRequest.store.test.ts`, `bookingForm.test.ts` (API), `test:e2e` con API activa y caída |
| CA-5 | ✅ | `seo.test.ts` |
| CA-6 | ✅ | Respaldo programado y ejecutado (también con el entorno reducido de cron); recuperación probada en carpeta de prueba; `restore.sh --test` con cantidades iguales |
| CA-7 | ✅ | `lilly-api` y `lilly-web` en línea; los demás contenedores y procesos sin cambios |
| CA-8 | ✅ | Ver "Comprobación pública" |

## Verificación
| Comando | Resultado |
|---|---|
| `node scripts/check-standards.mjs` | 0 errores, 0 avisos |
| `yarn --cwd api typecheck` · `test` | OK · 38 pasan, 7 omitidas (requieren base desechable) |
| `yarn --cwd app typecheck` · `lint` · `test` | OK · OK · 56 pasan |

## Revisión independiente
- **Ronda 1:** CAMBIOS REQUERIDOS: faltaban pruebas del envío como formulario y de los stores y el catálogo. Corregido; además se evita guardar dos veces con doble toque.
- **Ronda 2:** sin cambios de código pendientes. El veredicto sigue en CAMBIOS REQUERIDOS solo hasta registrar CA-8.

## Comprobación pública (después de los pasos del usuario)
El usuario ejecutó `setup-nginx.sh` y `set-whatsapp.sh` y creó la ruta de la API.
- CA-8 ✅: por la IP de la red local, tres pedidos con IP falsa distinta comparten contador (599, 598, 597); desde el túnel local, cada IP tiene el suyo. Probado con el límite general (GET); el de envíos usa la misma IP.
- Sitio y API responden por HTTPS; CORS permite `https://lilly.gormeno.com`; `/health` responde 404 desde fuera.
- El sitio carga servicios, galería y configuración desde la API, sin errores en el navegador.
- El número de ejemplo ya no está en la base ni en el respaldo del front.
- No se envió ninguna solicitud real: el guardado en la base publicada falta probarlo desde un teléfono.
- El DNS local de la VM aún no resolvía la API; se probó con la dirección que entrega `1.1.1.1`.

El revisor condicionó la aprobación a registrar CA-8; no volvió a ver este registro.

## Pasos manuales pendientes
1. Probar desde un teléfono (iPhone e Instagram) enviando una solicitud, y confirmar el número de destino.
2. `bash deploy/export-backup.sh` y sacar la primera copia (no probado: pide una clave).
3. Borrar `app/public/vercel.svg` (logo de plantilla).
4. Push, PR y merge.

## Menores abiertos (antes de la entrega)
- `deploy.sh` compila sobre la carpeta desde la que corre el sitio: si la compilación falla, el sitio puede quedar caído.
- Un envío antes de que responda la API no se guarda y puede ir al número de respaldo.
- La API registra IP y navegador en sus logs, aunque Nginx no guarda accesos.
- Textos fijos ("Ayline", "San Joaquín") en dos componentes; detalles de historias; `key` de la galería por título; contenido de respaldo copiado a mano.
- Los cuatro menores abiertos de LILLY-001A (gzip inválido, mensajes en inglés y otros) no se abordaron.

## Desviaciones e incidencias
- El sitio envía la solicitud como formulario (la API ya lo aceptaba) para evitar la consulta previa de CORS al salir hacia WhatsApp.
- La restauración de prueba usa un contenedor desechable sin red, en vez de una base temporal dentro de la de Lilly.
- El hook de control rechazó un comando porque borraba `vercel.svg` (coincide con la regla de despliegues). No se esquivó: el archivo queda.
- `deploy.sh`, `backup.sh` y `restore.sh` ejecutan por dentro `db:migrate`, `pg_dump` y `psql`, sin que el hook pregunte. `db:migrate` corrió sobre la base de Lilly sin migraciones pendientes.
- No se modificó ninguna prueba existente ni ninguna migración.
