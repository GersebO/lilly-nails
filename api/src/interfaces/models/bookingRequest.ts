// Claves exactas del jsonb de app.booking_request_build
export type BookingStatus = "nueva" | "confirmada" | "realizada" | "cancelada";

export interface BookingRequest {
  id: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  styleRef: string | null;
  preferredTime: string | null;
  status: BookingStatus;
  confirmedAt: Date | null;
  internalNote: string | null;
  createdAt: Date;
  updatedAt: Date | null;
}

/** Respuesta pública: idéntica para envíos reales y descartados. */
export interface BookingReceipt {
  received: true;
}
