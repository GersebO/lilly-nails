// Sincronizar con: api/src/schemas/bookingRequest.ts. Los opcionales se omiten, nunca null.
export interface IBookingCreatePayload {
  clientName: string
  serviceId: string
  styleRef?: string
  preferredTime?: string
  website?: string
}
