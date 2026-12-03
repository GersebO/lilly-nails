import type { ILoginPayload } from '@/store/interfaces/auth.interface'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import { api, refreshAccessToken } from '@/utils/api'

export const authService = {
  login: (payload: ILoginPayload) => api.post<IDataResponse<{ accessToken: string }>>('/auth/login', payload),
  refresh: () => refreshAccessToken(),
  logout: () => api.post<IDataResponse<unknown>>('/auth/logout'),
}
