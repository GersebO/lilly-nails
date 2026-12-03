import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useServiceStore } from '@/store/zustand/service.store'
import { api } from '@/utils/api'
import { createApiError } from '../../helpers/apiError'

describe('useServiceStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useServiceStore.setState({ serviceList: null, hasError: false })
  })

  it('carga los servicios públicos', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { success: true, data: [{ name: 'Softgel' }], error: null } })
    await useServiceStore.getState().serviceGetPublic()
    expect(api.get).toHaveBeenCalledWith('/services/getPublic', expect.anything())
    expect(useServiceStore.getState().serviceList).toHaveLength(1)
  })

  it('marca el error con el mensaje del backend y deja la lista sin cargar', async () => {
    vi.mocked(api.get).mockRejectedValue(createApiError(500, 'Error interno del servidor'))
    await useServiceStore.getState().serviceGetPublic()
    expect(useServiceStore.getState()).toMatchObject({ hasError: true, errorMessage: 'Error interno del servidor', serviceList: null })
  })
})
