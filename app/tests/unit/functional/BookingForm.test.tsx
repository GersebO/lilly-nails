import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BookingForm } from '@/components/functional/landing/BookingForm'
import { api } from '@/utils/api'
import { fallbackServices } from '@/utils/fallbackContent'
import { openWhatsApp } from '@/utils/whatsapp'

vi.mock('@/utils/whatsapp', async (original) => ({ ...(await original<object>()), openWhatsApp: vi.fn() }))

const services = fallbackServices.map((s, i) => ({ ...s, id: `id-${i}` }))

async function fillAndSend(list = services) {
  const user = userEvent.setup()
  render(<BookingForm idPrefix="t" services={list} whatsappPhone="56911111111" initialStyle="French Floral" />)
  await user.type(screen.getByLabelText('Tu nombre'), 'Camila')
  await user.selectOptions(screen.getByLabelText('Servicio de interés'), 'Softgel Tips Completos')
  await user.click(screen.getByRole('button', { name: 'Enviar por WhatsApp' }))
}

describe('BookingForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(api.post).mockResolvedValue({ data: { success: true, data: { received: true }, error: null } })
  })
  afterEach(cleanup)

  it('no envía sin nombre ni servicio', async () => {
    render(<BookingForm idPrefix="t" services={services} whatsappPhone="56911111111" />)
    await userEvent.click(screen.getByRole('button', { name: 'Enviar por WhatsApp' }))
    expect(screen.getAllByRole('alert')).toHaveLength(2)
    expect(api.post).not.toHaveBeenCalled()
    expect(openWhatsApp).not.toHaveBeenCalled()
  })

  it('guarda la solicitud y abre WhatsApp con el mensaje', async () => {
    await fillAndSend()
    const body = vi.mocked(api.post).mock.calls[0][1] as URLSearchParams
    expect(Object.fromEntries(body)).toEqual({ clientName: 'Camila', serviceId: 'id-1', styleRef: 'French Floral' })
    expect(vi.mocked(openWhatsApp).mock.calls[0][0]).toContain('https://wa.me/56911111111?text=')
  })

  it('abre WhatsApp aunque la API falle', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('caída'))
    await fillAndSend()
    expect(openWhatsApp).toHaveBeenCalledOnce()
  })

  it('con contenido de respaldo no intenta guardar y abre WhatsApp', async () => {
    await fillAndSend(fallbackServices)
    expect(api.post).not.toHaveBeenCalled()
    expect(openWhatsApp).toHaveBeenCalledOnce()
  })
})
