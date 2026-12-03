import { create } from 'zustand'
import { galleryItemService } from '@/store/services/galleryItem.service'
import type { IGalleryItem } from '@/store/interfaces/galleryItem.interface'
import { parseApiError } from '@/utils/apiError'

interface GalleryItemState {
  /** null mientras la API no haya respondido. */
  galleryItemList: IGalleryItem[] | null
  isLoading: boolean
  hasError: boolean
  errorMessage: string
  galleryItemGetPublic: () => Promise<void>
}

export const useGalleryItemStore = create<GalleryItemState>((set) => ({
  galleryItemList: null,
  isLoading: false,
  hasError: false,
  errorMessage: '',

  galleryItemGetPublic: async () => {
    set({ isLoading: true, hasError: false, errorMessage: '' })
    try {
      const { data } = await galleryItemService.getPublic()
      set({ galleryItemList: data.data, isLoading: false })
    } catch (err) {
      set({ isLoading: false, hasError: true, errorMessage: parseApiError(err).message })
    }
  },
}))
