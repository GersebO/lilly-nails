import { create } from 'zustand'
import type { IGalleryEditPayload, IGalleryItem, IGalleryUploadPayload } from '@/store/interfaces/galleryItem.interface'
import { galleryItemService } from '@/store/services/galleryItem.service'
import { IDLE, LOADING, NO_ERROR, failed, type IRequestState } from './request'

interface AdminGalleryState extends IRequestState {
  galleryList: IGalleryItem[] | null
  galleryGetAll: () => Promise<void>
  /** Guarda los datos; si viene una foto, la sube junto con ellos. */
  gallerySave: (payload: IGalleryEditPayload | IGalleryUploadPayload) => Promise<boolean>
  galleryRemove: (id: string) => Promise<boolean>
  galleryClearError: () => void
}

const byOrder = (a: IGalleryItem, b: IGalleryItem) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt)

export const useAdminGalleryStore = create<AdminGalleryState>((set) => ({
  ...IDLE,
  galleryList: null,

  galleryGetAll: async () => {
    set(LOADING)
    try {
      const { data } = await galleryItemService.getAll()
      set({ ...IDLE, galleryList: data.data ?? [] })
    } catch (err) {
      set(failed(err, 'No se pudo cargar la galería'))
    }
  },

  gallerySave: async (payload) => {
    set(LOADING)
    try {
      const { data } = 'photo' in payload ? await galleryItemService.upload(payload) : await galleryItemService.upsert(payload)
      const saved = data.data!
      set((state) => ({ ...IDLE, galleryList: [...(state.galleryList ?? []).filter((g) => g.id !== saved.id), saved].sort(byOrder) }))
      return true
    } catch (err) {
      set(failed(err, 'No se pudo guardar. Revisa tu conexión e inténtalo otra vez'))
      return false
    }
  },

  galleryRemove: async (id) => {
    set(LOADING)
    try {
      const { data } = await galleryItemService.remove(id)
      set({ ...IDLE, galleryList: data.data ?? [] })
      return true
    } catch (err) {
      set(failed(err, 'No se pudo borrar la foto'))
      return false
    }
  },

  galleryClearError: () => set(NO_ERROR),
}))
