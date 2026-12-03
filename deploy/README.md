# Publicación de lilly.nails.05 en la VM

| Qué | Dónde |
|---|---|
| Sitio | pm2 `lilly-web`, `127.0.0.1:3030` → `lilly.gormeno.com` |
| API | pm2 `lilly-api`, `127.0.0.1:3031` → `api-lilly.gormeno.com` |
| Base | Docker, proyecto `lilly`, `127.0.0.1:5435` |
| Respaldos | `~/backups/lilly` (14 días), registro en `~/backups/lilly.log` |

## Comandos

| Para | Comando |
|---|---|
| Crear la configuración (una vez) | `bash deploy/setup-env.sh` |
| Publicar los cambios | `bash deploy/deploy.sh` |
| Instalar el sitio en Nginx (una vez) | `sudo bash deploy/setup-nginx.sh` |
| Cambiar el número de WhatsApp | `bash deploy/set-whatsapp.sh` |
| Programar el respaldo | `bash deploy/backup.sh --install` |
| Respaldar ahora | `bash deploy/backup.sh --force` |
| Probar la restauración | `bash deploy/restore.sh --test` |
| Preparar una copia para sacar de la VM | `bash deploy/export-backup.sh` |
| Crear la administradora o cambiar su contraseña | `yarn --cwd api db:seed-admin` |

## Volver a la versión anterior
`deploy.sh` guarda la publicación previa en `build/`. Si la nueva falla:

```bash
rm -rf api/dist && mv build/api.old api/dist
rm -rf build/web && mv build/web.old build/web
pm2 restart lilly-api lilly-web
```

Esto no revierte migraciones ni dependencias.

## Cloudflare
En Zero Trust → Networks → Tunnels → tu túnel → Public Hostnames, sin modificar los existentes:

- `lilly.gormeno.com` → HTTP → `127.0.0.1:80`
- `api-lilly.gormeno.com` → HTTP → `127.0.0.1:80`

## Número de WhatsApp
Vive en la base (el que usa el sitio) y en la configuración del front (solo si la API está caída). `set-whatsapp.sh` cambia ambos. Ninguno se guarda en git. **Antes de entregar el enlace hay que poner el número de Ayline** y confirmarlo desde un teléfono.

## Copia fuera de la VM
1. En la VM: `bash deploy/export-backup.sh`. Pide una frase de clave; guárdala fuera de la VM.
2. En tu equipo, en la misma red: usa el comando `scp` que imprime el script.
3. Para abrirla: `gpg -o lilly.tar -d <archivo>.gpg` (en Windows, Gpg4win).

## Antes de recibir solicitudes reales
- La indexación sigue apagada (`NEXT_PUBLIC_ALLOW_INDEXING`) hasta la entrega.
- Prueba desde datos móviles, en iPhone y en el navegador de Instagram.
