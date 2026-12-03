import { api } from '@/utils/api'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { IService, IServiceUpsertPayload } from '@/store/interfaces/service.interface'

export const serviceService = {
  getPublic: () => api.get<IDataResponse<IService[]>>('/services/getPublic', { timeout: 8000 }),
  getAll: () => api.get<IDataResponse<IService[]>>('/services/getAll'),
  upsert: (payload: IServiceUpsertPayload) => api.post<IDataResponse<IService>>('/services/upsert', payload),
  remove: (id: string) => api.delete<IDataResponse<IService[]>>(`/services/remove/${id}`),
}
