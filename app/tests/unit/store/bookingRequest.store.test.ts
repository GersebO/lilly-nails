import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useBookingRequestStore } from '@/store/zustand/bookingRequest.store'
import { api } from '@/utils/api'
import { createApiError } from '../../helpers/apiError'

const payload = { clientName: 'Camila', serviceId: 'id-1' }

describe('useBookingRequestStore', () => {
  beforeEach(() => vi.clearAllMocks())

  it('envía como formulario y deja que termine al salir de la página', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { success: true } })
    await expect(useBookingRequestStore.getState().bookingRequestCreate(payload)).resolves.toBe(true)

    const [url, body, options] = vi.mocked(api.post).mock.calls[0]
    expect(url).toBe('/bookings/createPublic')
    expect(Object.fromEntries(body as URLSearchParams)).toEqual(payload)
    expect(options).toMatchObject({
      adapter: 'fetch',
      fetchOptions: { keepalive: true },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  })

  it('retorna false con el mensaje del backend', async () => {
    vi.mocked(api.post).mockRejectedValue(createApiError(429, 'Demasiadas solicitudes'))
    await expect(useBookingRequestStore.getState().bookingRequestCreate(payload)).resolves.toBe(false)
    expect(useBookingRequestStore.getState()).toMatchObject({ hasError: true, errorMessage: 'Demasiadas solicitudes' })
  })
})
