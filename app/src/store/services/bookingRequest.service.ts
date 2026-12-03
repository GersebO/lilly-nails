import { api } from '@/utils/api'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { IBookingCreatePayload, IBookingRequest, IBookingUpsertPayload } from '@/store/interfaces/bookingRequest.interface'

export const bookingRequestService = {
  // La página navega a WhatsApp justo después: keepalive deja que el envío termine, y el
  // formato de formulario evita la consulta previa de CORS.
  createPublic: (payload: IBookingCreatePayload) =>
    api.post<IDataResponse<{ received: true }>>('/bookings/createPublic', new URLSearchParams({ ...payload }), {
      adapter: 'fetch',
      fetchOptions: { keepalive: true },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      withCredentials: false,
      timeout: 8000,
    }),
  getAll: () => api.get<IDataResponse<IBookingRequest[]>>('/bookings/getAll'),
  upsert: (payload: IBookingUpsertPayload) => api.post<IDataResponse<IBookingRequest>>('/bookings/upsert', payload),
  remove: (id: string) => api.delete<IDataResponse<IBookingRequest[]>>(`/bookings/remove/${id}`),
}
