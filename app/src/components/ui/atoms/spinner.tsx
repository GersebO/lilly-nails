import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SpinnerProps {
  /** Texto para lectores de pantalla. */
  label?: string
  className?: string
}

export function Spinner({ label = 'Cargando', className }: SpinnerProps) {
  return (
    <div data-slot="spinner" role="status" className={cn('flex justify-center py-10', className)}>
      <LoaderCircle className="size-8 animate-spin text-primary" aria-hidden />
      <span className="sr-only">{label}</span>
    </div>
  )
}
