export interface IBookingInput {
  clientName: string
  serviceKey: string
  preferredTime: string
}

/** Mismas reglas que api/src/schemas/bookingRequest.ts. */
export function validateBooking({ clientName, serviceKey, preferredTime }: IBookingInput) {
  const errors: Partial<Record<keyof IBookingInput, string>> = {}
  const name = clientName.trim()
  if ([...name].length < 2) errors.clientName = 'Escribe tu nombre (mínimo 2 caracteres)'
  else if (name.length > 60) errors.clientName = 'El nombre admite hasta 60 caracteres'
  if (!serviceKey) errors.serviceKey = 'Elige un servicio'
  if (preferredTime.trim().length > 100) errors.preferredTime = 'La preferencia admite hasta 100 caracteres'
  return errors
}
