import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/atoms/badge'

export interface SectionHeadingProps {
  /** Etiqueta pequeña sobre el título. */
  eyebrow: string
  /** Título de la sección. */
  title: string
  /** Bajada opcional. */
  description?: string
  /** Alineación. */
  align?: 'center' | 'left'
}

export function SectionHeading({ eyebrow, title, description, align = 'center' }: SectionHeadingProps) {
  return (
    <div data-slot="section-heading" className={cn('max-w-2xl space-y-3', align === 'center' && 'mx-auto flex flex-col items-center text-center')}>
      <Badge className="tracking-widest uppercase">{eyebrow}</Badge>
      <h2 className="font-display text-3xl font-bold text-foreground">{title}</h2>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
    </div>
  )
}
