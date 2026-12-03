// src/utils/api.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { config } from './config'
import type { IDataResponse } from '@/store/interfaces/response.interface'

interface AuthHandlers {
  getAccessToken: () => string | null
  onTokenRefreshed: (token: string) => void
  onSessionExpired: () => void
}

let authHandlers: AuthHandlers | null = null

export function registerAuthHandlers(handlers: AuthHandlers): void {
  authHandlers = handlers
}

export const api = axios.create({
  baseURL: config.apiUrl,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((axiosConfig) => {
  const token = authHandlers?.getAccessToken()
  if (token) {
    axiosConfig.headers.Authorization = `Bearer ${token}`
  }
  return axiosConfig
})

let refreshPromise: Promise<string> | null = null

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<IDataResponse<{ accessToken: string }>>('/auth/refresh')
      .then(({ data }) => {
        const token = data.data!.accessToken
        authHandlers?.onTokenRefreshed(token)
        return token
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

const NO_REFRESH_URLS = ['/auth/login', '/auth/refresh']

type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean }

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableRequest | undefined
    const isAuthEndpoint = NO_REFRESH_URLS.some((url) => original?.url?.endsWith(url))

    if (error.response?.status !== 401 || !original || original._retry || isAuthEndpoint) {
      return Promise.reject(error)
    }

    original._retry = true
    try {
      const token = await refreshAccessToken()
      original.headers.Authorization = `Bearer ${token}`
      return api(original)
    } catch {
      authHandlers?.onSessionExpired()
      return Promise.reject(error)
    }
  },
)
