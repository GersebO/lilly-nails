import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useGalleryItemStore } from '@/store/zustand/galleryItem.store'
import { useSettingStore } from '@/store/zustand/setting.store'
import { api } from '@/utils/api'
import { createApiError } from '../../helpers/apiError'

const cases = [
  {
    name: 'useGalleryItemStore',
    url: '/gallery/getPublic',
    data: [{ title: 'French Floral' }],
    reset: () => useGalleryItemStore.setState({ galleryItemList: null, hasError: false }),
    load: () => useGalleryItemStore.getState().galleryItemGetPublic(),
    value: () => useGalleryItemStore.getState().galleryItemList,
    state: () => useGalleryItemStore.getState(),
  },
  {
    name: 'useSettingStore',
    url: '/settings/getPublic',
    data: { whatsappPhone: '56911111111' },
    reset: () => useSettingStore.setState({ settings: null, hasError: false }),
    load: () => useSettingStore.getState().settingGetPublic(),
    value: () => useSettingStore.getState().settings,
    state: () => useSettingStore.getState(),
  },
]

describe.each(cases)('$name', ({ url, data, reset, load, value, state }) => {
  beforeEach(() => {
    vi.clearAllMocks()
    reset()
  })

  it('carga los datos públicos', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { success: true, data, error: null } })
    await load()
    expect(api.get).toHaveBeenCalledWith(url, expect.anything())
    expect(value()).toEqual(data)
  })

  it('guarda el mensaje del backend y queda sin datos', async () => {
    vi.mocked(api.get).mockRejectedValue(createApiError(500, 'Error interno del servidor'))
    await load()
    expect(state()).toMatchObject({ hasError: true, errorMessage: 'Error interno del servidor' })
    expect(value()).toBeNull()
  })
})
