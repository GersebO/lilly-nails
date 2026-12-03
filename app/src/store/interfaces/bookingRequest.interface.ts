// Sincronizar con: api/src/schemas/bookingRequest.ts. Los opcionales se omiten, nunca null.
export interface IBookingCreatePayload {
  clientName: string
  serviceId: string
  styleRef?: string
  preferredTime?: string
  website?: string
}

export type BookingStatus = 'nueva' | 'confirmada' | 'realizada' | 'cancelada'

// Sincronizar con: api/src/interfaces/models/bookingRequest.ts
export interface IBookingRequest {
  id: string
  clientName: string
  serviceId: string
  serviceName: string
  styleRef: string | null
  preferredTime: string | null
  status: BookingStatus
  confirmedAt: string | null
  internalNote: string | null
  createdAt: string
  updatedAt: string | null
}

export interface IBookingUpsertPayload {
  id: string
  status: BookingStatus
  confirmedAt: string | null
  internalNote: string | null
}
