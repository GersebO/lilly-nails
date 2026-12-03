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

  await page.getByRole('button', { name: 'Cerrar sesión' }).first().click()
  await page.waitForURL(/\/admin\/login/)
  await page.goto(`${SITE}/admin/bookings`)
  await page.waitForURL(/\/admin\/login/)
  ok('al salir ya no se puede volver')

  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
