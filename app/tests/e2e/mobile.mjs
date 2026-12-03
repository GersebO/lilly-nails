// Flujo móvil a 360 px contra el sitio publicado en local.
// Uso: yarn --cwd app test:e2e   (opcional: SITE_URL, API_LOCAL, SHOT_DIR)
// La solicitud de hora y WhatsApp se simulan: no se escribe nada en la base.
import assert from 'node:assert/strict'
import { chromium, devices } from 'playwright'

const SITE = process.env.SITE_URL ?? 'http://127.0.0.1:3030'
const API_LOCAL = process.env.API_LOCAL ?? 'http://127.0.0.1:3031'
const SHOT_DIR = process.env.SHOT_DIR

const browser = await chromium.launch()

async function open({ apiUp }) {
  const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined, viewport: { width: 360, height: 780 }, locale: 'es-CL' })
  const page = await context.newPage()
  const seen = { posts: [], whatsapp: [], errors: [] }
  page.on('pageerror', (error) => seen.errors.push(error.message))
  const cors = { 'access-control-allow-origin': new URL(SITE).origin, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type' }

  await context.route(/\/api\/v1\//, async (route) => {
    const request = route.request()
    if (!apiUp) return route.abort()
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
    if (request.method() === 'POST') {
      seen.posts.push(request.postData())
      return route.fulfill({ status: 201, headers: cors, json: { success: true, data: { received: true }, error: null } })
    }
    const { pathname } = new URL(request.url())
    const response = await fetch(`${API_LOCAL}${pathname}`)
    return route.fulfill({ status: response.status, headers: cors, contentType: 'application/json', body: await response.text() })
  })
  await context.route(/https:\/\/wa\.me\//, (route) => {
    seen.whatsapp.push(route.request().url())
    return route.fulfill({ contentType: 'text/html', body: '<p>WhatsApp</p>' })
  })

  await page.goto(SITE, { waitUntil: 'networkidle' })
  return { context, page, seen }
}

const noHorizontalScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)

try {
  for (const apiUp of [true, false]) {
    const { context, page, seen } = await open({ apiUp })

    const order = await page.$$eval('[data-slot$="-section"], [data-slot="public-navbar"], [data-slot="public-footer"]', (nodes) => nodes.map((n) => n.dataset.slot))
    assert.deepEqual(order, ['public-navbar', 'hero-section', 'services-section', 'gallery-section', 'about-section', 'contact-section', 'public-footer'])
    assert.ok(await noHorizontalScroll(page), 'hay scroll horizontal a 360 px')
    if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/movil-${apiUp ? 'con' : 'sin'}-api.png`, fullPage: true })

    // El modal se cierra con Escape y devuelve el foco
    const heroButton = page.getByRole('button', { name: 'Pedir mi Cita' })
    await heroButton.click()
    await page.getByRole('dialog').waitFor()
    assert.ok(await noHorizontalScroll(page))
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'detached' })
    assert.ok(await heroButton.evaluate((el) => el === document.activeElement), 'el foco no volvió al botón')

    // Pedir un estilo desde la galería
    await page.getByRole('button', { name: 'Ver detalle de French Floral' }).click()
    await page.getByRole('button', { name: 'Pedir este estilo' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Tu nombre').fill('Prueba Movil')
    await dialog.getByLabel('Servicio de interés').selectOption('Softgel Tips Completos')
    await dialog.getByRole('button', { name: 'Enviar por WhatsApp' }).click()
    await page.waitForURL(/wa\.me/)

    const url = new URL(seen.whatsapp[0])
    assert.match(url.pathname, /^\/569\d{8}$/)
    assert.equal(url.searchParams.get('text'), '¡Hola Ayline! 🌸 Soy Prueba Movil. Quisiera consultar disponibilidad para *Softgel Tips Completos* (estilo: French Floral). ¿Tendrás horas disponibles? ✨')
    assert.equal(seen.posts.length, apiUp ? 1 : 0)
    assert.deepEqual(seen.errors, [])
    console.log(`OK  API ${apiUp ? 'activa' : 'caída'}: 7 secciones, sin scroll horizontal, Escape y foco, WhatsApp`)
    await context.close()
  }
} finally {
  await browser.close()
}
