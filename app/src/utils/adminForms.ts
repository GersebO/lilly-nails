import type { BookingStatus, IBookingRequest, IBookingUpsertPayload } from '@/store/interfaces/bookingRequest.interface'
import type { IService, IServiceUpsertPayload } from '@/store/interfaces/service.interface'

export const STATUS_LABELS: Record<BookingStatus, string> = {
  nueva: 'Nueva',
  confirmada: 'Confirmada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
}

const dateTime = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))

/** Fecha ISO → valor de un input datetime-local, en la hora del teléfono. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null)

export const lines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean)

export function bookingToForm(booking: IBookingRequest) {
  return { status: booking.status as string, confirmedAt: toLocalInput(booking.confirmedAt), internalNote: booking.internalNote ?? '' }
}

export function formToBooking(id: string, form: Record<string, string | boolean>): IBookingUpsertPayload {
  return {
    id,
    status: form.status as BookingStatus,
    confirmedAt: fromLocalInput(String(form.confirmedAt)),
    internalNote: String(form.internalNote).trim() || null,
  }
}

export function serviceToForm(service: IService | null, nextOrder: number) {
  return {
    name: service?.name ?? '',
    priceClp: service ? String(service.priceClp) : '',
    priceType: (service?.priceType ?? 'from') as string,
    priceUnit: service?.priceUnit ?? '',
    description: service?.description ?? '',
    features: service?.features.join('\n') ?? '',
    icon: service?.icon ?? 'sparkles',
    sortOrder: String(service?.sortOrder ?? nextOrder),
    featured: service?.featured ?? false,
    active: service?.active ?? true,
  }
}

/** "12.000" y "$12000" valen como precio; vacío o con letras queda como no número. */
export function parsePrice(value: string): number {
  const clean = value.replace(/[$.\s]/g, '')
  return /^\d+$/.test(clean) ? Number(clean) : Number.NaN
}

/** Vacío es 0; cualquier otra cosa que no sea un número entero queda como no número. */
export const parsePosition = (value: string) => (value.trim() === '' ? 0 : /^\d{1,4}$/.test(value.trim()) ? Number(value) : Number.NaN)

export function formToService(id: string | undefined, form: Record<string, string | boolean>): IServiceUpsertPayload {
  return {
    id,
    name: String(form.name).trim(),
    priceClp: parsePrice(String(form.priceClp)),
    priceType: form.priceType as IService['priceType'],
    priceUnit: String(form.priceUnit).trim() || null,
    description: String(form.description).trim(),
    features: lines(String(form.features)),
    icon: String(form.icon),
    sortOrder: parsePosition(String(form.sortOrder)),
    featured: Boolean(form.featured),
    active: Boolean(form.active),
  }
}
