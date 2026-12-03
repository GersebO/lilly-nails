import * as React from 'react'
import { MapPin } from 'lucide-react'
import { BrandIcon } from '@/components/ui/atoms/brand-icon'

export interface ContactSectionProps {
  /** Comuna (nunca la dirección exacta). */
  location: string
  /** Perfil de Instagram. */
  instagramUrl: string
  /** Usuario de Instagram con @. */
  handle: string
  /** Formulario de cita. */
  children: React.ReactNode
}

export function ContactSection({ location, instagramUrl, handle, children }: ContactSectionProps) {
  return (
    <section id="contacto" data-slot="contact-section" className="scroll-mt-20 py-14">
      <div className="mx-auto max-w-4xl px-4">
        <div className="rounded-3xl border border-border bg-gradient-to-br from-card via-rose-soft/50 to-rose-blush p-5 py-10 shadow-soft">
          <div className="mx-auto max-w-xl space-y-3 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground"><BrandIcon name="whatsapp" /></span>
            <h2 className="font-display text-3xl font-bold text-foreground">¿Lista para consentir tus uñas?</h2>
            <p className="text-sm text-muted-foreground">Atención con cita previa en la comuna de <strong>{location}</strong>. Escríbeme para consultar disponibilidad de horarios.</p>
          </div>
          <div className="mx-auto mt-7 max-w-md rounded-2xl border border-border bg-card p-5">{children}</div>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-foreground">
            <span className="flex items-center gap-2"><MapPin className="size-4 text-primary" aria-hidden />Comuna de {location}, Santiago</span>
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary"><BrandIcon name="instagram" className="text-primary" />{handle}</a>
          </div>
        </div>
      </div>
    </section>
  )
}
