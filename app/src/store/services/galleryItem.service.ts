import { api } from '@/utils/api'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { IGalleryItem } from '@/store/interfaces/galleryItem.interface'

export const galleryItemService = {
  getPublic: () => api.get<IDataResponse<IGalleryItem[]>>('/gallery/getPublic', { timeout: 8000 }),
}
