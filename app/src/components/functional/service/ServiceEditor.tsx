'use client'

import { useState } from 'react'
import { FieldsForm, type FieldDefinition, type FieldValues } from '@/components/ui/organisms/fields-form'
import { useAdminService } from '@/store/hooks/useAdminService.hook'
import type { IService } from '@/store/interfaces/service.interface'
import { formToService, serviceToForm } from '@/utils/adminForms'

const FIELDS: FieldDefinition[] = [
  { name: 'name', label: 'Nombre' },
  { name: 'priceClp', label: 'Precio en pesos', type: 'numeric' },
  { name: 'priceType', label: 'Tipo de precio', type: 'select', options: [{ value: 'from', label: 'Desde' }, { value: 'fixed', label: 'Precio fijo' }] },
  { name: 'priceUnit', label: 'Unidad (opcional)', hint: 'Por ejemplo: por uña' },
  { name: 'description', label: 'Descripción', type: 'textarea' },
  { name: 'features', label: 'Características', type: 'textarea', hint: 'Una por línea' },
  {
    name: 'icon', label: 'Ícono', type: 'select',
    options: [
      { value: 'sparkles', label: 'Destellos' }, { value: 'paintbrush', label: 'Pincel' }, { value: 'gem', label: 'Gema' },
      { value: 'shield', label: 'Escudo' }, { value: 'hand', label: 'Mano' }, { value: 'palette', label: 'Paleta' }, { value: 'heart', label: 'Corazón' },
    ],
  },
  { name: 'sortOrder', label: 'Posición en la lista', type: 'numeric', hint: 'El número menor aparece primero' },
  { name: 'featured', label: 'Marcar como "Más pedido"', type: 'checkbox' },
  { name: 'active', label: 'Visible en el sitio', type: 'checkbox' },
]

export function ServiceEditor({ service, nextOrder, onSaved }: { service: IService | null; nextOrder: number; onSaved: () => void }) {
  const { isLoading, errorMessage, fieldErrors, serviceUpsert } = useAdminService()
  const [values, setValues] = useState<FieldValues>(() => serviceToForm(service, nextOrder))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = () => {
    const payload = formToService(service?.id, values)
    const found = {
      ...(!payload.name && { name: 'Escribe el nombre' }),
      ...(Number.isNaN(payload.priceClp) && { priceClp: 'Escribe el precio solo con números' }),
      ...(Number.isNaN(payload.sortOrder) && { sortOrder: 'La posición es un número' }),
    }
    setErrors(found)
    if (Object.keys(found).length === 0) void serviceUpsert(payload).then((done) => done && onSaved())
  }

  return (
    <FieldsForm
      idPrefix="service"
      fields={FIELDS}
      values={values}
      errors={{ ...fieldErrors, ...errors }}
      errorMessage={errorMessage}
      isSaving={isLoading}
      onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
      onSubmit={handleSubmit}
    />
  )
}
