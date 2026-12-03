import { SectionHeading } from '@/components/ui/molecules/section-heading'
import { ServiceCard, type ServiceCardProps } from '@/components/ui/molecules/service-card'

export interface ServicesSectionProps {
  /** Servicios a mostrar. */
  services: (Omit<ServiceCardProps, 'onSelect'> & { key: string })[]
  /** Al elegir un servicio. */
  onSelect: (key: string) => void
}

export function ServicesSection({ services, onSelect }: ServicesSectionProps) {
  return (
    <section id="servicios" data-slot="services-section" className="scroll-mt-20 bg-card/60 py-14 @container/services">
      <div className="mx-auto max-w-6xl space-y-10 px-4">
        <SectionHeading eyebrow="Nuestros Servicios" title="Lo que tus manos necesitan" description="Técnicas modernas y productos profesionales para mantener tus uñas impecables, resistentes y a la moda." />
        <div className="grid gap-6 @2xl/services:grid-cols-2 @5xl/services:grid-cols-3">
          {services.map(({ key, ...service }) => <ServiceCard key={key} {...service} onSelect={() => onSelect(key)} />)}
        </div>
      </div>
    </section>
  )
}
