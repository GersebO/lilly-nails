import { describe, expect, it } from 'vitest'
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/utils/whatsapp'

const base = { clientName: ' Camila ', serviceName: 'Softgel Tips Completos' }

describe('mensaje de WhatsApp (ESPEC §5)', () => {
  it('sin estilo ni preferencia', () => {
    expect(buildWhatsAppMessage(base)).toBe(
      '¡Hola Ayline! 🌸 Soy Camila. Quisiera consultar disponibilidad para *Softgel Tips Completos*. ¿Tendrás horas disponibles? ✨',
    )
  })

  it('con estilo y preferencia', () => {
    expect(buildWhatsAppMessage({ ...base, styleRef: 'French Floral', preferredTime: 'Sábado' })).toBe(
      '¡Hola Ayline! 🌸 Soy Camila. Quisiera consultar disponibilidad para *Softgel Tips Completos* (estilo: French Floral) (preferencia: Sábado). ¿Tendrás horas disponibles? ✨',
    )
  })

  it('codifica emojis y símbolos y limpia el número', () => {
    const message = buildWhatsAppMessage({ ...base, serviceName: 'Polygel & Kapping' })
    const url = new URL(buildWhatsAppUrl('+56 9 1111 1111', message))
    expect(url.pathname).toBe('/56911111111')
    expect(url.searchParams.get('text')).toBe(message)
  })
})
