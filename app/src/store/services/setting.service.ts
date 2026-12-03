import { api } from '@/utils/api'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { IPublicSettings } from '@/store/interfaces/setting.interface'

export const settingService = {
  getPublic: () => api.get<IDataResponse<Partial<IPublicSettings>>>('/settings/getPublic', { timeout: 8000 }),
}
