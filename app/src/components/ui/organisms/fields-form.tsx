import * as React from 'react'
import { Button } from '@/components/ui/atoms/button'
import { Input } from '@/components/ui/atoms/input'
import { Label } from '@/components/ui/atoms/label'
import { NativeSelect } from '@/components/ui/atoms/native-select'
import { Textarea } from '@/components/ui/atoms/textarea'

export interface FieldDefinition {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'select' | 'checkbox' | 'datetime-local' | 'numeric' | 'tel'
  /** Opciones del tipo select. */
  options?: { value: string; label: string }[]
  /** Ayuda bajo el campo. */
  hint?: string
}

export type FieldValues = Record<string, string | boolean>

export interface FieldsFormProps {
  /** Prefijo para los id de los campos. */
  idPrefix: string
  /** Campos en orden. */
  fields: FieldDefinition[]
  /** Valores actuales. */
  values: FieldValues
  /** Errores por campo. */
  errors?: Record<string, string>
  /** Error general. */
  errorMessage?: string
  /** Confirmación tras guardar. */
  successMessage?: string
  /** Guardando. */
  isSaving?: boolean
  /** Texto del botón principal. */
  submitLabel?: string
  /** Acciones secundarias, bajo el botón. */
  children?: React.ReactNode
  /** Cambio de un campo. */
  onChange: (name: string, value: string | boolean) => void
  /** Guardar. */
  onSubmit: () => void
}

export function FieldsForm({ idPrefix, fields, values, errors = {}, errorMessage, successMessage, isSaving = false, submitLabel = 'Guardar', children, onChange, onSubmit }: FieldsFormProps) {
  return (
    <form data-slot="fields-form" noValidate className="space-y-4" onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      {fields.map((field) => {
        const id = `${idPrefix}-${field.name}`
        const error = errors[field.name]
        const note = error ?? field.hint
        const common = { id, 'aria-invalid': Boolean(error), 'aria-describedby': note ? `${id}-note` : undefined }
        const value = String(values[field.name] ?? '')
        const change = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(field.name, event.target.value)
        return (
          <div key={field.name}>
            {field.type === 'checkbox' ? (
              <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-foreground">
                <input {...common} type="checkbox" className="size-5 accent-primary" checked={Boolean(values[field.name])} onChange={(event) => onChange(field.name, event.target.checked)} />
                {field.label}
              </label>
            ) : (
              <>
                <Label htmlFor={id}>{field.label}</Label>
                {field.type === 'textarea' ? (
                  <Textarea {...common} rows={4} value={value} onChange={change} />
                ) : field.type === 'select' ? (
                  <NativeSelect {...common} value={value} onChange={change}>
                    {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </NativeSelect>
                ) : (
                  <Input {...common} type={field.type === 'datetime-local' || field.type === 'tel' ? field.type : 'text'} inputMode={field.type === 'numeric' ? 'numeric' : undefined} value={value} onChange={change} />
                )}
              </>
            )}
            {note && <p id={`${id}-note`} role={error ? 'alert' : undefined} className={error ? 'mt-1 text-xs text-destructive' : 'mt-1 text-xs text-muted-foreground'}>{note}</p>}
          </div>
        )
      })}
      {errorMessage && <p role="alert" className="rounded-xl bg-warning-soft px-3 py-2 text-sm text-warning">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-xl bg-success-soft px-3 py-2 text-sm text-foreground">{successMessage}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSaving}>{isSaving ? 'Guardando…' : submitLabel}</Button>
      {children}
    </form>
  )
}
