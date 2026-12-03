import { Gem, Hand, Heart, Paintbrush, Palette, Shield, Sparkles, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/atoms/badge'
import { Button } from '@/components/ui/atoms/button'

const ICONS: Record<string, LucideIcon> = {
  paintbrush: Paintbrush, gem: Gem, shield: Shield, hand: Hand, palette: Palette, heart: Heart,
}

export interface ServiceCardProps {
  /** Nombre del servicio. */
  name: string
  /** Descripción. */
  description: string
  /** Características destacadas. */
  features: string[]
  /** Rótulo sobre el precio, por ejemplo "Desde". */
  priceCaption: string
  /** Precio ya formateado. */
  price: string
  /** Nombre del ícono. */
  icon: string
  /** Marca "Más pedido". */
  featured?: boolean
  /** Al elegir el servicio. */
  onSelect: () => void
}

export function ServiceCard({ name, description, features, priceCaption, price, icon, featured = false, onSelect }: ServiceCardProps) {
  const Icon = ICONS[icon] ?? Sparkles
  return (
    <article data-slot="service-card" className={cn('flex h-full flex-col justify-between rounded-3xl border bg-card p-6 shadow-soft', featured ? 'border-rose-accent' : 'border-border')}>
      <div>
        <div className="mb-4 flex items-start justify-between gap-3">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-primary"><Icon className="size-6" aria-hidden /></span>
          {featured && <Badge variant="default">Más pedido ⭐</Badge>}
        </div>
        <h3 className="mb-2 font-display text-xl font-semibold text-foreground">{name}</h3>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{description}</p>
        {features.length > 0 && (
          <ul className="mb-5 space-y-1.5 text-xs text-muted-foreground">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-1.5"><Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden />{feature}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-border pt-4">
        <p>
          <span className="block text-xs text-muted-foreground">{priceCaption}</span>
          <span className="text-lg font-bold text-primary">{price}</span>
        </p>
        <Button variant={featured ? 'default' : 'soft'} size="sm" onClick={onSelect} aria-label={`Elegir servicio ${name}`}>Elegir servicio</Button>
      </div>
    </article>
  )
}
