import { cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePublicCatalog } from '@/store/hooks/usePublicCatalog.hook'
import { useGalleryItemStore } from '@/store/zustand/galleryItem.store'
import { useServiceStore } from '@/store/zustand/service.store'
import { useSettingStore } from '@/store/zustand/setting.store'
import { api } from '@/utils/api'
import { config } from '@/utils/config'
import { fallbackServices } from '@/utils/fallbackContent'

describe('usePublicCatalog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useServiceStore.setState({ serviceList: null })
    useGalleryItemStore.setState({ galleryItemList: null })
    useSettingStore.setState({ settings: null })
  })
  afterEach(cleanup)

  it('con la API caída entrega el contenido y el número de respaldo', async () => {
    vi.mocked(api.get).mockRejectedValue(new Error('caída'))
    const { result } = renderHook(() => usePublicCatalog())
    await waitFor(() => expect(useSettingStore.getState().hasError).toBe(true))
    expect(result.current.services).toEqual(fallbackServices)
    expect(result.current.settings.whatsappPhone).toBe(config.whatsappFallback)
  })

  it('con la API activa usa sus datos, también una lista vacía', async () => {
    vi.mocked(api.get).mockImplementation(async (url: string) => ({
      data: { success: true, data: url.startsWith('/settings') ? { whatsappPhone: '56911111111' } : [] },
    }))
    const { result } = renderHook(() => usePublicCatalog())
    await waitFor(() => expect(result.current.settings.whatsappPhone).toBe('56911111111'))
    await waitFor(() => expect(result.current.works).toEqual([]))
    expect(result.current.services).toEqual([])
    expect(result.current.settings.hero.ownerName).toBe('Ayline')
  })
})
