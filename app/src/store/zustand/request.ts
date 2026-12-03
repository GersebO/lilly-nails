import { parseApiError } from '@/utils/apiError'

export interface IRequestState {
  isLoading: boolean
  hasError: boolean
  errorMessage: string
  fieldErrors: Record<string, string>
}

export const IDLE: IRequestState = { isLoading: false, hasError: false, errorMessage: '', fieldErrors: {} }
/** Quita el error sin interrumpir un envío en curso. */
export const NO_ERROR = { hasError: false, errorMessage: '', fieldErrors: {} }
export const LOADING: IRequestState = { ...IDLE, isLoading: true }

export function failed(err: unknown, fallback: string): IRequestState {
  const { message, fieldErrors } = parseApiError(err, fallback)
  return { isLoading: false, hasError: true, errorMessage: message, fieldErrors }
}
