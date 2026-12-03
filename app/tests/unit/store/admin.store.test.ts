import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAdminBookingStore } from '@/store/zustand/adminBooking.store'
import { useAdminServiceStore } from '@/store/zustand/adminService.store'
import { useAdminSettingStore } from '@/store/zustand/adminSetting.store'
import { api } from '@/utils/api'
import { createApiError } from '../../helpers/apiError'

const ok = <T,>(data: T) => ({ data: { success: true, data } })
const booking = { id: 'b1', status: 'nueva' }
const service = (id: string, sortOrder: number) => ({ id, name: id, sortOrder })

describe('stores del panel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAdminBookingStore.setState({ bookingList: null })
    useAdminBookingStore.getState().bookingClearError()
    useAdminServiceStore.setState({ serviceList: null })
    useAdminSettingStore.setState({ values: null })
  })

  it('carga, actualiza y borra solicitudes', async () => {
    vi.mocked(api.get).mockResolvedValue(ok([booking]))
    await useAdminBookingStore.getState().bookingGetAll()
    vi.mocked(api.post).mockResolvedValue(ok({ ...booking, status: 'confirmada' }))
    await useAdminBookingStore.getState().bookingUpsert({ id: 'b1', status: 'confirmada', confirmedAt: null, internalNote: null })
    expect(useAdminBookingStore.getState().bookingList?.[0].status).toBe('confirmada')
    vi.mocked(api.delete).mockResolvedValue(ok([]))
    await expect(useAdminBookingStore.getState().bookingRemove('b1')).resolves.toBe(true)
    expect(api.delete).toHaveBeenCalledWith('/bookings/remove/b1')
    expect(useAdminBookingStore.getState().bookingList).toEqual([])
  })

  it('si falla la carga deja el mensaje y no inventa una lista vacía', async () => {
    vi.mocked(api.get).mockRejectedValue(createApiError(500, 'Error interno'))
    await useAdminBookingStore.getState().bookingGetAll()
    expect(useAdminBookingStore.getState()).toMatchObject({ bookingList: null, errorMessage: 'Error interno' })
  })

  it('ordena los servicios al guardar y entrega errores por campo', async () => {
    useAdminServiceStore.setState({ serviceList: [service('a', 2) as never] })
    vi.mocked(api.post).mockResolvedValue(ok(service('b', 1)))
    await useAdminServiceStore.getState().serviceUpsert({} as never)
    expect(useAdminServiceStore.getState().serviceList?.map((s) => s.id)).toEqual(['b', 'a'])
    vi.mocked(api.post).mockRejectedValue(createApiError(400, 'Datos de entrada inválidos', [{ field: 'name', message: 'Falta' }]))
    await expect(useAdminServiceStore.getState().serviceUpsert({} as never)).resolves.toBe(false)
    expect(useAdminServiceStore.getState().fieldErrors).toEqual({ name: 'Falta' })
  })

  it('lee la configuración como objeto y conserva lo guardado antes de un error', async () => {
    vi.mocked(api.get).mockResolvedValue(ok([{ key: 'whatsappPhone', value: '56900000000' }]))
    await useAdminSettingStore.getState().settingGetAll()
    vi.mocked(api.post)
      .mockResolvedValueOnce(ok({ key: 'whatsappPhone', value: '56911111111' }))
      .mockRejectedValueOnce(createApiError(400, 'Datos de entrada inválidos'))
    const saved = await useAdminSettingStore.getState().settingSave([
      { key: 'whatsappPhone', value: '56911111111' },
      { key: 'instagramUser', value: '!!' },
    ])
    expect(saved).toBe(false)
    expect(useAdminSettingStore.getState().values?.whatsappPhone).toBe('56911111111')
  })
})
