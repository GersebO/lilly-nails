import { api } from '@/utils/api'
import { photoForm, photoUpload } from './photoUpload'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { IGalleryEditPayload, IGalleryItem, IGalleryUploadPayload } from '@/store/interfaces/galleryItem.interface'

export const galleryItemService = {
  getPublic: () => api.get<IDataResponse<IGalleryItem[]>>('/gallery/getPublic', { timeout: 8000 }),
  getAll: () => api.get<IDataResponse<IGalleryItem[]>>('/gallery/getAll'),
  upsert: (payload: IGalleryEditPayload) => api.post<IDataResponse<IGalleryItem>>('/gallery/upsert', payload),
  upload: ({ photo, ...fields }: IGalleryUploadPayload) =>
    api.post<IDataResponse<IGalleryItem>>('/gallery/upload', photoForm(photo, fields), photoUpload),
  remove: (id: string) => api.delete<IDataResponse<IGalleryItem[]>>(`/gallery/remove/${id}`),
}
