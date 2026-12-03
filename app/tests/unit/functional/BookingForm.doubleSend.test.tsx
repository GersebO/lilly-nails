import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BookingForm } from '@/components/functional/landing/BookingForm'
import { api } from '@/utils/api'
import { fallbackServices } from '@/utils/fallbackContent'
import { openWhatsApp } from '@/utils/whatsapp'

vi.mock('@/utils/whatsapp', async (original) => ({ ...(await original<object>()), openWhatsApp: vi.fn() }))

describe('BookingForm, doble toque', () => {
  afterEach(cleanup)

  it('guarda una sola solicitud y vuelve a abrir WhatsApp', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { success: true } })
    const user = userEvent.setup()
    render(<BookingForm idPrefix="t" services={fallbackServices.map((s, i) => ({ ...s, id: `id-${i}` }))} whatsappPhone="56911111111" />)
    await user.type(screen.getByLabelText('Tu nombre'), 'Camila')
    await user.selectOptions(screen.getByLabelText('Servicio de interés'), 'Softgel Tips Completos')
    await user.dblClick(screen.getByRole('button', { name: 'Enviar por WhatsApp' }))
    expect(api.post).toHaveBeenCalledOnce()
    expect(openWhatsApp).toHaveBeenCalledTimes(2)
  })
})
