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

  // El sitio público muestra los cambios sin volver a publicar
  await page.goto(SITE)
  await page.getByText('$13.500').first().waitFor()
  await page.getByText('Servicio de prueba').first().waitFor()
  ok('el sitio muestra los cambios sin recompilar')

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
