import { AxiosError, AxiosHeaders } from 'axios'
import type { IDataResponse, IFieldError } from '@/store/interfaces/response.interface'

export function createApiError(
  status: number,
  error: string,
  details?: IFieldError[],
): AxiosError<IDataResponse<null>> {
  const headers = new AxiosHeaders()
  return new AxiosError<IDataResponse<null>>(
    `Request failed with status code ${status}`,
    AxiosError.ERR_BAD_REQUEST,
    { headers },
    {},
    {
      status,
      statusText: 'Error',
      headers,
      config: { headers },
      data: {
        success: false,
        data: null,
        error,
        ...(details ? { details } : {}),
      },
    },
  )
}
