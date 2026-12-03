// Recorrido del panel a 360 px. Lo lanza admin.sh contra un entorno desechable.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const SITE = process.env.SITE_URL
const { E2E_EMAIL: email, E2E_PASSWORD: password, SHOT_DIR } = process.env
assert.ok(SITE?.includes('localhost'), 'solo contra un entorno local de prueba')

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 360, height: 780 }, locale: 'es-CL', isMobile: true, hasTouch: true })
const page = await context.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
const noHorizontalScroll = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
const ok = (message) => console.log(`OK  ${message}`)

try {
  // Sin sesión, el panel lleva al ingreso
  await page.goto(`${SITE}/admin/bookings`)
  await page.waitForURL(/\/admin\/login\?next=/)

  await page.getByLabel('Correo').fill(email)
  await page.getByLabel('Contraseña').fill('equivocada-123')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.getByText('Correo o contraseña incorrectos').waitFor()
  ok('sin sesión pide ingresar y una clave mala se rechaza')

  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.waitForURL(/\/admin\/bookings$/)
  assert.ok(await noHorizontalScroll())

  // La sesión sobrevive a recargar (cookie) y nada queda en el almacenamiento del navegador
  await page.reload()
  await page.getByRole('button', { name: 'Cerrar sesión' }).first().waitFor()
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0)
  assert.equal(await page.evaluate(() => document.cookie.includes('refreshToken')), false)
  ok('entra, sigue dentro al recargar y no guarda claves a la vista')
  if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/panel.png` })

  // Solicitudes: cambiar estado y nota, filtrar y borrar con confirmación
  await page.getByRole('button', { name: /Camila Prueba/ }).click()
  await page.getByLabel('Estado').selectOption('confirmada')
  await page.getByLabel('Fecha y hora confirmada').fill('2026-12-20T15:30')
  await page.getByLabel('Nota').fill('Trae diseño')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByRole('dialog').waitFor({ state: 'detached' })
  await page.reload()
  await page.getByRole('button', { name: 'Nuevas' }).click()
  await page.getByText('No hay solicitudes en este estado').waitFor()
  await page.getByRole('button', { name: 'Confirmadas' }).click()
  await page.getByRole('button', { name: /Camila Prueba/ }).click()
  assert.equal(await page.getByLabel('Nota').inputValue(), 'Trae diseño')
  assert.equal(await page.getByLabel('Fecha y hora confirmada').inputValue(), '2026-12-20T15:30')
  await page.getByRole('button', { name: 'Borrar solicitud' }).click()
  await page.getByRole('button', { name: 'Sí, borrar' }).click()
  await page.getByText('No hay solicitudes en este estado').waitFor()
  assert.ok(await noHorizontalScroll())
  ok('solicitudes: cambia estado, fecha y nota, filtra y borra')

  // Servicios: cambiar un precio y crear uno
  await page.getByRole('link', { name: 'Servicios' }).click()
  await page.getByRole('button', { name: /Esmaltado Permanente/ }).click()
  await page.getByLabel('Precio en pesos').fill('13.500')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByText('Desde: $13.500').waitFor()
  await page.getByRole('button', { name: 'Nuevo servicio' }).click()
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByText('Escribe el nombre').waitFor()
  await page.getByLabel('Nombre').fill('Servicio de prueba')
  await page.getByLabel('Precio en pesos').fill('7000')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByRole('button', { name: /Servicio de prueba/ }).waitFor()
  assert.ok(await noHorizontalScroll())
  ok('servicios: cambia un precio, valida y crea')
  if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/servicios.png` })

  // Mi negocio: número y disponibilidad
  await page.getByRole('link', { name: 'Mi negocio' }).click()
  await page.getByText('todavía es el de ejemplo').waitFor()
  await page.getByRole('button', { name: /Contacto y disponibilidad/ }).click()
  await page.getByLabel('Número de WhatsApp').fill('123')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByText('El número debe tener el formato 569XXXXXXXX').waitFor()
  await page.getByLabel('Número de WhatsApp').fill('+56 9 1234 5678')
  await page.getByLabel('Disponibilidad', { exact: true }).selectOption('full')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByText('Cambios guardados').waitFor()
  assert.equal(await page.getByText('todavía es el de ejemplo').count(), 0)
  for (const title of [/Textos del inicio/, /Sobre ti/]) {
    await page.getByRole('button', { name: title }).click()
    await page.getByRole('button', { name: 'Guardar' }).click()
    await page.getByRole('dialog').waitFor({ state: 'detached' })
  }
  assert.ok(await noHorizontalScroll())
  ok('mi negocio: valida el número, lo guarda y guarda los textos')
  if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/negocio.png` })

  // Fotos: perfil y galería. La captura de pantalla sirve de foto de ejemplo
  const sample = { name: 'foto.png', mimeType: 'image/png', buffer: await page.screenshot() }
  await page.getByRole('button', { name: /Foto de perfil/ }).click()
  await page.locator('#profile-photo').setInputFiles(sample)
  await page.getByRole('button', { name: 'Guardar foto' }).click()
  await page.getByText('Con foto').waitFor()

  await page.getByRole('link', { name: 'Galería' }).click()
  await page.getByRole('button', { name: 'Subir foto' }).click()
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByText('Elige una foto').waitFor()
  await page.locator('#gallery-photo').setInputFiles({ name: 'nota.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no soy una foto') })
  await page.getByLabel('Título').fill('Trabajo de prueba')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByText('El archivo no es una foto válida').waitFor()
  // HEIC_SAMPLE permite repetir el recorrido con una foto real de iPhone
  await page.locator('#gallery-photo').setInputFiles(process.env.HEIC_SAMPLE || sample)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 60000 })
  await page.getByRole('button', { name: /Trabajo de prueba/ }).waitFor()
  assert.ok(await noHorizontalScroll())
  if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/galeria.png` })
  ok('fotos: sube perfil y trabajo, y rechaza un archivo falso')

  // El sitio público muestra los cambios sin volver a publicar
  await page.goto(SITE)
  await page.getByText('$13.500').first().waitFor()
  await page.getByText('Servicio de prueba').first().waitFor()
  const loaded = (locator) => locator.evaluate((img) => img.decode().then(() => img.naturalWidth > 0))
  const profile = page.getByRole('img', { name: /Foto de/ })
  await profile.scrollIntoViewIfNeeded()
  assert.ok(await loaded(profile))
  await page.getByRole('button', { name: 'Ver detalle de Trabajo de prueba' }).click()
  assert.ok(await loaded(page.getByRole('dialog').getByRole('img')))
  if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/sitio-foto.png` })
  await page.keyboard.press('Escape')
  ok('el sitio muestra precios y fotos nuevos sin recompilar')

  // Ocultar la saca del sitio
  await page.goto(`${SITE}/admin/gallery`)
  await page.getByRole('button', { name: /Trabajo de prueba/ }).click()
  await page.getByLabel('Publicada en el sitio').uncheck()
  await page.getByRole('button', { name: 'Guardar' }).click()
  await page.getByText('Oculta').waitFor()
  await page.goto(SITE)
  await page.getByRole('button', { name: 'Ver detalle de French Floral' }).waitFor()
  assert.equal(await page.getByRole('button', { name: 'Ver detalle de Trabajo de prueba' }).count(), 0)
  ok('una foto oculta deja de verse en el sitio')

  await page.goto(`${SITE}/admin/bookings`)
  await page.getByRole('button', { name: 'Cerrar sesión' }).first().click()
  await page.waitForURL(/\/admin\/login/)
  await page.goto(`${SITE}/admin/bookings`)
  await page.waitForURL(/\/admin\/login/)
  ok('al salir ya no se puede volver')

  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
