import { api } from '@/utils/api'
import { photoForm, photoUpload } from './photoUpload'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { IPublicSettings, ISetting, ISettingUpsertPayload } from '@/store/interfaces/setting.interface'

export const settingService = {
  getPublic: () => api.get<IDataResponse<Partial<IPublicSettings>>>('/settings/getPublic', { timeout: 8000 }),
  getAll: () => api.get<IDataResponse<ISetting[]>>('/settings/getAll'),
  upsert: (payload: ISettingUpsertPayload) => api.post<IDataResponse<ISetting>>('/settings/upsert', payload),
  uploadProfilePhoto: (photo: File) => api.post<IDataResponse<ISetting>>('/settings/uploadProfilePhoto', photoForm(photo), photoUpload),
  removeProfilePhoto: () => api.delete<IDataResponse<ISetting>>('/settings/removeProfilePhoto'),
}
