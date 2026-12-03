import Link from 'next/link'
import { CircleCheck, Heart } from 'lucide-react'
import { Badge } from '@/components/ui/atoms/badge'
import { BrandIcon } from '@/components/ui/atoms/brand-icon'
import { Button } from '@/components/ui/atoms/button'

export interface HeroContent {
  badge: string
  location: string
  title: string
  titleAccent: string
  description: string
  trustItems: string[]
  ownerName: string
  showcaseTitle: string
  showcaseDescription: string
  highlightLabel: string
  happyClientsLabel: string
  floatingTitle: string
  floatingText: string
}

export interface HeroSectionProps {
  /** Textos editables del hero. */
  content: HeroContent
  /** Usuario de Instagram con @. */
  handle: string
  /** Disponibilidad actual. */
  available: boolean
  /** Abre la solicitud de cita. */
  onBook: () => void
}

export function HeroSection({ content, handle, available, onBook }: HeroSectionProps) {
  return (
    <header id="inicio" data-slot="hero-section" className="scroll-mt-20 @container/hero">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-10 @3xl/hero:grid-cols-12 @3xl/hero:py-20">
        <div className="space-y-6 text-center @3xl/hero:col-span-7 @3xl/hero:text-left">
          <Badge className="max-w-full justify-center border border-border bg-card uppercase">✨ {content.badge} • {content.location}</Badge>
          <h1 className="font-display text-4xl leading-tight font-bold text-foreground @3xl/hero:text-6xl">
            {content.title}
            <span className="block font-script text-5xl font-normal text-primary @3xl/hero:text-7xl">{content.titleAccent}</span>
          </h1>
          <p className="mx-auto max-w-xl leading-relaxed font-light text-muted-foreground @3xl/hero:mx-0">{content.description}</p>
          <div className="flex flex-col justify-center gap-3 @md/hero:flex-row @3xl/hero:justify-start">
            <Button size="lg" onClick={onBook}><BrandIcon name="whatsapp" />Pedir mi Cita</Button>
            <Button asChild size="lg" variant="outline"><Link href="#servicios">Ver Servicios &amp; Precios</Link></Button>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-border pt-5 text-xs text-muted-foreground @3xl/hero:justify-start">
            {content.trustItems.map((item) => <li key={item} className="flex items-center gap-1.5"><CircleCheck className="size-4 text-primary" aria-hidden />{item}</li>)}
          </ul>
        </div>
        <div className="mx-auto w-full max-w-sm @3xl/hero:col-span-5">
          <div className="rounded-3xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-xl">👩‍🎨</span>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-foreground">{content.ownerName} ✨💕</h2>
                <p className="truncate text-xs font-medium text-primary">{handle}</p>
              </div>
              <Badge variant={available ? 'success' : 'warning'} className="ml-auto">{available ? 'Disponible' : 'Sin cupos'}</Badge>
            </div>
            <div className="mt-4 flex min-h-60 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-pink-100 via-rose-50 to-purple-50 p-6 text-center">
              <span aria-hidden className="mb-3 flex size-16 items-center justify-center rounded-full bg-card text-3xl shadow-md">💅</span>
              <h3 className="font-display text-lg font-semibold text-foreground">{content.showcaseTitle}</h3>
              <p className="mt-1 max-w-56 text-xs text-muted-foreground">{content.showcaseDescription}</p>
              <Badge className="mt-3 bg-card">{content.highlightLabel}</Badge>
            </div>
            <div className="mt-4 flex justify-between gap-2 text-xs text-muted-foreground">
              <span>📍 {content.location}, RM</span>
              <span className="flex items-center gap-1 font-semibold text-primary"><Heart className="size-3.5" aria-hidden />{content.happyClientsLabel}</span>
            </div>
          </div>
          <div className="mt-3 ml-auto flex w-fit items-center gap-3 rounded-2xl border border-border bg-card px-4 py-2.5 shadow-soft">
            <span aria-hidden className="text-2xl">💖</span>
            <p><span className="block text-xs text-muted-foreground">{content.floatingTitle}</span><span className="text-xs font-bold text-foreground">{content.floatingText}</span></p>
          </div>
        </div>
      </div>
    </header>
  )
}
