import { cn } from '@/lib/utils'

export interface LogoProps {
  /** Nombre de la marca. */
  name: string
  /** Línea bajo el nombre. */
  subtitle?: string
  className?: string
}

export function Logo({ name, subtitle, className }: LogoProps) {
  return (
    <span data-slot="logo" className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-rose-accent bg-card text-lg">✨</span>
      <span className="min-w-0">
        <span className="block truncate font-display text-lg leading-tight font-bold text-foreground">{name}</span>
        {subtitle && <span className="block truncate text-[10px] font-medium tracking-widest text-rose-text uppercase">{subtitle}</span>}
      </span>
    </span>
  )
}
