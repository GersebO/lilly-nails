'use client'

import { useState } from 'react'
import { FieldsForm, type FieldDefinition, type FieldValues } from '@/components/ui/organisms/fields-form'
import { useAdminBooking } from '@/store/hooks/useAdminBooking.hook'
import type { IBookingRequest } from '@/store/interfaces/bookingRequest.interface'
import { STATUS_LABELS, bookingToForm, formToBooking } from '@/utils/adminForms'

const FIELDS: FieldDefinition[] = [
  { name: 'status', label: 'Estado', type: 'select', options: Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })) },
  { name: 'confirmedAt', label: 'Fecha y hora confirmada', type: 'datetime-local' },
  { name: 'internalNote', label: 'Nota', type: 'textarea', hint: 'Solo la ves tú' },
]

export function BookingEditor({ booking, onSaved }: { booking: IBookingRequest; onSaved: () => void }) {
  const { isLoading, errorMessage, fieldErrors, bookingUpsert } = useAdminBooking()
  const [values, setValues] = useState<FieldValues>(() => bookingToForm(booking))

  return (
    <FieldsForm
      idPrefix="booking"
      fields={FIELDS}
      values={values}
      errors={fieldErrors}
      errorMessage={errorMessage}
      isSaving={isLoading}
      onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
      onSubmit={() => void bookingUpsert(formToBooking(booking.id, values)).then((done) => done && onSaved())}
    />
  )
}
