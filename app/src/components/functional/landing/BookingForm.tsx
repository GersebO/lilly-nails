'use client'

import { useRef, useState } from 'react'
import { BookingFormFields, type BookingFormValues } from '@/components/ui/molecules/booking-form-fields'
import { useBookingRequest } from '@/store/hooks/useBookingRequest.hook'
import type { IService } from '@/store/interfaces/service.interface'
import { validateBooking } from '@/utils/bookingValidation'
import { formatClp } from '@/utils/price'
import { buildWhatsAppMessage, buildWhatsAppUrl, openWhatsApp } from '@/utils/whatsapp'

interface BookingFormProps {
  idPrefix: string
  services: IService[]
  whatsappPhone: string
  /** Nombre del servicio preseleccionado. */
  initialService?: string
  initialStyle?: string
}

/** Formulario único de cita: lo usan el modal y la sección de contacto. */
export function BookingForm({ idPrefix, services, whatsappPhone, initialService = '', initialStyle }: BookingFormProps) {
  const { bookingRequestCreate } = useBookingRequest()
  // El nombre es la clave del selector: se mantiene al pasar del contenido de respaldo al real
  const [values, setValues] = useState<BookingFormValues>({ clientName: '', serviceKey: initialService, preferredTime: '', website: '' })
  const [styleRef, setStyleRef] = useState(initialStyle)
  const [errors, setErrors] = useState<Partial<Record<keyof BookingFormValues, string>>>({})
  const [notice, setNotice] = useState('')

  // Última solicitud guardada: un doble toque no la duplica
  const lastSaved = useRef('')

  const selected = services.find((service) => service.name === values.serviceKey)

  const handleSubmit = () => {
    const found = validateBooking({ ...values, serviceKey: selected ? values.serviceKey : '' })
    setErrors(found)
    if (Object.keys(found).length > 0 || !selected) return

    const clientName = values.clientName.trim()
    const preferredTime = values.preferredTime.trim()

    // Se guarda sin esperar la respuesta: si falla, WhatsApp se abre igual
    const payload = {
      clientName,
      serviceId: selected.id,
      ...(styleRef && { styleRef }),
      ...(preferredTime && { preferredTime }),
      ...(values.website && { website: values.website }),
    }
    const signature = JSON.stringify(payload)
    if (selected.id && lastSaved.current !== signature) {
      lastSaved.current = signature
      void bookingRequestCreate(payload).then((saved) => {
        if (!saved) lastSaved.current = ''
      })
    }
    setNotice('Abriendo WhatsApp…')
    openWhatsApp(buildWhatsAppUrl(whatsappPhone, buildWhatsAppMessage({ clientName, serviceName: selected.name, styleRef, preferredTime })))
  }

  return (
    <BookingFormFields
      idPrefix={idPrefix}
      values={values}
      errors={errors}
      styleRef={styleRef}
      notice={notice}
      options={services.map((s) => ({ value: s.name, label: `${s.name} (${s.priceType === 'from' ? 'desde ' : ''}${formatClp(s.priceClp)})` }))}
      onChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
      onRemoveStyle={() => setStyleRef(undefined)}
      onSubmit={handleSubmit}
    />
  )
}
