import { api } from '@/utils/api'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { IService } from '@/store/interfaces/service.interface'

export const serviceService = {
  getPublic: () => api.get<IDataResponse<IService[]>>('/services/getPublic', { timeout: 8000 }),
}
