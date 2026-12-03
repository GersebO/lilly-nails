// src/utils/apiError.ts
import axios from 'axios'
import type { IDataResponse } from '@/store/interfaces/response.interface'

export interface IParsedApiError {
  message: string
  fieldErrors: Record<string, string>
}

export function parseApiError(
  err: unknown,
  fallback = 'Ocurrió un error inesperado',
): IParsedApiError {
  if (axios.isAxiosError<IDataResponse<unknown>>(err)) {
    const body = err.response?.data

    if (body?.error) {
      const fieldErrors = Object.fromEntries(
        (body.details ?? []).map((detail) => [detail.field, detail.message]),
      )
      return { message: body.error, fieldErrors }
    }

    if (!err.response) {
      return { message: 'No se pudo conectar con el servidor', fieldErrors: {} }
    }
  }

  return { message: fallback, fieldErrors: {} }
}
