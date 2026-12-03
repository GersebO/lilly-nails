# Especificación: app lilly.nails.05

## 0. Instrucciones para el agente

- Este documento define **qué** construir. Para el **cómo** (estructura, estilo de código, flujo de trabajo), usa las skills y convenciones de `Agentes-Skills-work`. Si chocan con el stack sugerido en la sección 8, mandan las convenciones y se deja anotado el cambio.
- La landing `lilly_nails_05_landing_page.html` es la **base visual y de contenido**. Debe acompañar a este documento (`docs/referencia/`).
- No inventes datos del negocio. Lo marcado **PENDIENTE** va como configuración editable con un valor de ejemplo visible.
- Construye por fases (sección 11) y valida sus criterios antes de seguir.

## 1. Producto

App web para **lilly.nails.05**, emprendimiento de manicura de **Ayline** en San Joaquín, Santiago. Atención solo con cita previa.

**Objetivo:** que una clienta vea servicios y trabajos y pida una hora desde el celular, y que Ayline administre solicitudes, servicios, precios y fotos sin tocar código.

**Usuarias**
- **Clienta:** sin cuenta ni contraseña. Llega principalmente desde Instagram, en celular.
- **Ayline (administradora):** única cuenta. Usa el panel desde el celular. No es técnica.

## 2. Alcance

**Incluye (v1)**
1. Sitio público basado en la landing actual.
2. Solicitud de cita que se guarda en la base y luego abre WhatsApp.
3. Panel privado `/admin`: solicitudes, servicios, galería y datos del negocio.

**No incluye (v1):** pagos o abonos, cuentas de clientas, agenda con bloqueo automático de horarios, envío automático de WhatsApp o correo, varias profesionales, otros idiomas.

## 3. Identidad visual (conservar)

| Token | Valor |
|---|---|
| rose-blush | `#FFF0F5` |
| rose-soft | `#FDE2E8` |
| rose-accent | `#F48FB1` |
| rose-deep | `#EC407A` |
| pastel-lavender | `#EDE7F6` |
| pastel-gold | `#DFB76C` |
| pastel-sage | `#E8F5E9` |
| dark-plum | `#382229` |

- **Tipografías:** Playfair Display (títulos), Poppins (texto), Sacramento (acento manuscrito).
- **Fondo:** degradado 135° `#FFF9FA` → `#FFF0F5` → `#FAF5FF`.
- **Estilo:** tarjetas muy redondeadas, sombra rosada suave, navbar translúcida, botones tipo píldora, botones de WhatsApp en verde.
- **Tono:** español de Chile, cercano, tuteo, con emojis moderados.
- **Contraste:** el texto pequeño en `rose-accent` o gris claro, y el blanco sobre rosado, deben revisarse para cumplir WCAG AA. Si no cumplen, usa un tono más oscuro de la misma familia.

## 4. Sitio público

Una sola página, en este orden. Los textos se toman de la landing.

| # | Sección | Contenido | Datos |
|---|---|---|---|
| 1 | Navbar | Marca, anclas, Instagram, "Agendar Cita", menú móvil | Configuración |
| 2 | Hero (`#inicio`) | "Uñas hermosas con amor y dedicación", "Emprendimiento guiado por Dios", 2 botones, 3 sellos de confianza, tarjeta de perfil | Configuración |
| 3 | Servicios (`#servicios`) | Tarjetas con nombre, descripción, características, precio, etiqueta "Más pedido" | Base de datos |
| 4 | Galería (`#galeria`) | Grilla 2/3/4 columnas, detalle ampliado, "Pedir este estilo" | Base de datos |
| 5 | Sobre Ayline (`#sobre-mi`) | Presentación y 2 destacados | Configuración |
| 6 | Contacto (`#contacto`) | Formulario de cita, comuna, Instagram | Configuración |
| 7 | Footer | Marca, lema, redes, año automático | Configuración |

**Servicios iniciales (seed)**

| Orden | Nombre | Precio CLP | Tipo de precio | Destacado |
|---|---|---|---|---|
| 1 | Esmaltado Permanente | 12000 | desde | no |
| 2 | Softgel Tips Completos | 18000 | desde | sí |
| 3 | Polygel & Kapping | 20000 | desde | no |
| 4 | Manicura Rusa / Combinada | 10000 | desde | no |
| 5 | Nail Art a Mano Alzada | 1000 | desde, por uña | no |
| 6 | Retiro Cuidadoso & Spa | 5000 | fijo | no |

**Galería inicial (seed):** French Floral, Glitter Elegante, Frenchie Pink, Butterfly Nail Art, Milky White, Chrome Effect, Black Glossy, French Geométrico, con las descripciones de la landing. Sin foto, se muestra la tarjeta con degradado y emoji actual.

## 5. Solicitud de cita

**Un solo componente** para el modal y la sección de contacto.

| Campo | Obligatorio | Regla |
|---|---|---|
| Nombre | sí | 2 a 60 caracteres |
| Servicio | sí | Lista de servicios activos |
| Día u horario preferido | no | Texto, máximo 100 |
| Estilo de referencia | no | Se completa desde la galería y se puede quitar |

- Al elegir un servicio o un estilo, el formulario se abre con ese dato puesto.
- Al enviar: valida, guarda la solicitud como `nueva` y abre `https://wa.me/<numero>?text=<mensaje codificado>`.
- WhatsApp debe abrir también en iPhone y en el navegador interno de Instagram, sin que lo bloquee el bloqueador de ventanas.
- **Si falla el guardado, igual se abre WhatsApp.** La clienta nunca queda bloqueada.
- Mensaje: `¡Hola Ayline! 🌸 Soy {nombre}. Quisiera consultar disponibilidad para *{servicio}*{ (estilo: X)}{ (preferencia: Y)}. ¿Tendrás horas disponibles? ✨`
- Aviso bajo el botón: la hora queda confirmada solo cuando Ayline responde.
- Antispam: campo trampa oculto y límite de envíos por IP.

## 6. Panel `/admin`

Diseñado primero para celular, con la misma identidad visual.

- **Ingreso:** correo y contraseña. Hash Argon2 o bcrypt, cookie `HttpOnly` y `Secure`, límite de intentos, cerrar sesión. La cuenta se crea con un comando de seed, sin claves en el código.
- **Solicitudes:** lista de la más nueva a la más antigua, filtro por estado (`nueva`, `confirmada`, `realizada`, `cancelada`), cambio de estado, fecha y hora confirmada, nota interna, borrar con confirmación.
- **Servicios:** crear, editar, ordenar, activar o desactivar, marcar destacado.
- **Galería:** subir foto desde el celular (JPG, PNG, WebP, HEIC; máximo 10 MB), título, descripción, orden, publicar u ocultar. El servidor corrige la orientación, elimina metadatos (incluida la ubicación) y genera versiones optimizadas.
- **Configuración:** número de WhatsApp, Instagram, textos del hero y de "Sobre Ayline", foto de perfil, estado "Disponible / Sin cupos".

## 7. Modelo de datos

- `services`: id, name, description, features (lista), price_clp (entero), price_type (`from`/`fixed`), price_unit (opcional), icon, featured, active, sort_order, timestamps
- `gallery_items`: id, title, subtitle, description, image_path (opcional), emoji, published, sort_order, timestamps
- `booking_requests`: id, client_name, service_id, service_name (copia), style_ref, preferred_time, status, confirmed_at, internal_note, timestamps
- `settings`: clave y valor
- `admin_users`: id, email, password_hash, timestamps

**API (`/api/v1`)**
- Pública: `GET /services`, `GET /gallery`, `GET /settings/public`, `POST /bookings`
- Privada: `/auth/login`, `/auth/logout`, `/auth/me`, y CRUD bajo `/admin/{bookings,services,gallery,settings}`

Validación en el servidor para toda entrada.

## 8. Stack y despliegue (sugerido)

- **Front:** Next.js + TypeScript + Tailwind compilado (no el CDN).
- **API:** Node + TypeScript, separada del front.
- **Base:** PostgreSQL, con base y usuario propios.
- **Destino:** VM Ubuntu con pm2, Nginx y Cloudflare Tunnel.
- **Subdominios propuestos:** `lilly.gormeno.com` y `api-lilly.gormeno.com`.
- **Puertos propuestos:** front 3030, API 3031, solo en `127.0.0.1`. Verificar que estén libres.
- En Nginx usar `X-Forwarded-Proto https`. La IP real para el límite de envíos debe considerar el túnel.
- CORS limitado al dominio del front. URLs y secretos en `.env`, con `.env.example` sin valores reales.
- La base y las fotos subidas entran en el respaldo diario.
- El dominio puede cambiar después: ninguna URL escrita en el código.

## 9. Requisitos no funcionales

- Primero móvil: funciona desde 360 px sin scroll horizontal.
- Carga rápida: imágenes optimizadas y diferidas, fuentes sin bloquear.
- Accesibilidad: navegación por teclado, `Escape` cierra modales, foco controlado, etiquetas y textos alternativos.
- SEO: título "lilly.nails.05 | Uñas & Manicura en San Joaquín", descripción, Open Graph e ícono. `/admin` sin indexar.
- Privacidad: pedir solo los datos del formulario, con un aviso breve de para qué se usan. No publicar la dirección exacta.

## 10. Corregir respecto de la landing actual

- El número `56900000000` es de relleno: pasa a configuración.
- Sin nombre, el mensaje dice "Mi nombre es Hola": el nombre ahora es obligatorio.
- Los nombres de servicio difieren entre tarjetas, lista y modal: usar una sola fuente.
- El icono `fa-sparkles` probablemente no se ve con la versión gratuita de Font Awesome: reemplazar.
- "Disponible" está fijo: debe venir de la configuración.
- "Tendencia 2026" quedará desfasado: hacerlo editable.

## 11. Fases y criterios de aceptación

**Fase 1: sitio público**
- [ ] Se ve igual en identidad y orden que la landing, en celular y escritorio.
- [ ] Servicios y galería salen de la base.
- [ ] El formulario guarda la solicitud y abre WhatsApp con el mensaje correcto.
- [ ] Con la API caída, WhatsApp sigue funcionando.

**Fase 2: panel**
- [ ] Sin sesión, ninguna ruta privada responde datos.
- [ ] Ayline cambia un precio y se ve en el sitio sin recompilar.
- [ ] Sube una foto desde el celular y aparece derecha en la galería.
- [ ] Cambia el estado de una solicitud.

**Fase 3: publicación**
- [ ] Carga por HTTPS desde datos móviles.
- [ ] Vuelve a arrancar sola al reiniciar la VM.
- [ ] Respaldo y restauración probados.
- [ ] README con instalación, variables y despliegue.

**Pruebas mínimas:** validación de la solicitud, armado del mensaje, permisos del panel y un flujo completo en vista móvil.

## 12. Pendientes por confirmar con Ayline

| Dato | Mientras tanto |
|---|---|
| Número real de WhatsApp | Valor de ejemplo. **Bloquea la publicación** |
| Precios y servicios vigentes | Los de la sección 4 |
| Fotos reales de trabajos y de perfil | Tarjetas con emoji |
| Días y horarios de atención | No mostrar |
| Duración de las técnicas (hoy "15 a 21 días") | Texto actual |
| Frases "Productos de alta calidad", "Esterilización rigurosa", "Clientes felices" | Texto actual |
| Dominio definitivo | `lilly.gormeno.com` |
