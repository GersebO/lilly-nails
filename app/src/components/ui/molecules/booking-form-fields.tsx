import { X } from 'lucide-react'
import { Badge } from '@/components/ui/atoms/badge'
import { BrandIcon } from '@/components/ui/atoms/brand-icon'
import { Button } from '@/components/ui/atoms/button'
import { Input } from '@/components/ui/atoms/input'
import { Label } from '@/components/ui/atoms/label'
import { NativeSelect } from '@/components/ui/atoms/native-select'

export interface BookingFormValues {
  clientName: string
  serviceKey: string
  preferredTime: string
  /** Campo trampa: debe quedar vacío. */
  website: string
}

export interface BookingFormFieldsProps {
  /** Prefijo para que los id no se repitan entre formularios. */
  idPrefix: string
  /** Valores actuales. */
  values: BookingFormValues
  /** Servicios disponibles. */
  options: { value: string; label: string }[]
  /** Errores por campo. */
  errors?: Partial<Record<keyof BookingFormValues, string>>
  /** Estilo elegido en la galería. */
  styleRef?: string
  /** Aviso posterior al envío. */
  notice?: string
  /** Cambio de un campo. */
  onChange: (field: keyof BookingFormValues, value: string) => void
  /** Quita el estilo de referencia. */
  onRemoveStyle: () => void
  /** Envío del formulario. */
  onSubmit: () => void
}

export function BookingFormFields({ idPrefix, values, options, errors = {}, styleRef, notice, onChange, onRemoveStyle, onSubmit }: BookingFormFieldsProps) {
  const id = (name: string) => `${idPrefix}-${name}`
  const error = (field: keyof BookingFormValues) =>
    errors[field] && <p id={id(`${field}-error`)} role="alert" className="mt-1 text-xs text-destructive">{errors[field]}</p>
  const aria = (field: keyof BookingFormValues) => ({
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? id(`${field}-error`) : undefined,
  })

  return (
    <form data-slot="booking-form" noValidate className="space-y-4 text-left" onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      <div>
        <Label htmlFor={id('name')}>Tu nombre</Label>
        <Input id={id('name')} name="name" autoComplete="name" maxLength={60} placeholder="Ej: Camila Silva" value={values.clientName} onChange={(e) => onChange('clientName', e.target.value)} {...aria('clientName')} />
        {error('clientName')}
      </div>
      <div>
        <Label htmlFor={id('service')}>Servicio de interés</Label>
        <NativeSelect id={id('service')} value={values.serviceKey} onChange={(e) => onChange('serviceKey', e.target.value)} {...aria('serviceKey')}>
          <option value="">Elige un servicio</option>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </NativeSelect>
        {error('serviceKey')}
      </div>
      <div>
        <Label htmlFor={id('time')}>Día u horario preferido (opcional)</Label>
        <Input id={id('time')} maxLength={100} placeholder="Ej: Sábado por la tarde" value={values.preferredTime} onChange={(e) => onChange('preferredTime', e.target.value)} {...aria('preferredTime')} />
        {error('preferredTime')}
      </div>
      {styleRef && (
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Estilo: {styleRef}</Badge>
          <Button type="button" variant="ghost" size="sm" onClick={onRemoveStyle}><X aria-hidden />Quitar estilo</Button>
        </div>
      )}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={id('website')}>No completar</label>
        <input id={id('website')} name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => onChange('website', e.target.value)} />
      </div>
      <Button type="submit" variant="whatsapp" size="lg" className="w-full"><BrandIcon name="whatsapp" />Enviar por WhatsApp</Button>
      <p className="text-center text-xs text-muted-foreground">Tu hora queda confirmada solo cuando Ayline te responde. Usamos tu nombre y preferencia únicamente para coordinar la cita.</p>
      <p role="status" className="text-center text-xs font-medium text-rose-text empty:hidden">{notice}</p>
    </form>
  )
}
