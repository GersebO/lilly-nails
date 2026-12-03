import { BrandIcon } from '@/components/ui/atoms/brand-icon'
import { Button } from '@/components/ui/atoms/button'

export interface PublicFooterProps {
  /** Nombre de la marca. */
  name: string
  /** Lema. */
  motto: string
  /** Año en curso. */
  year: string
  /** Perfil de Instagram. */
  instagramUrl: string
  /** Abre la solicitud de cita. */
  onBook: () => void
}

export function PublicFooter({ name, motto, year, instagramUrl, onBook }: PublicFooterProps) {
  return (
    <footer data-slot="public-footer" className="border-t border-border bg-card py-8">
      <div className="mx-auto max-w-6xl space-y-3 px-4 text-center">
        <p className="font-display text-xl font-bold text-foreground">{name}</p>
        <p className="text-xs text-muted-foreground italic">&quot;{motto}&quot;</p>
        <div className="flex justify-center gap-2">
          <Button asChild variant="ghost" size="icon"><a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><BrandIcon name="instagram" /></a></Button>
          <Button variant="ghost" size="icon" aria-label="Agendar por WhatsApp" onClick={onBook}><BrandIcon name="whatsapp" /></Button>
        </div>
        <p className="text-xs text-muted-foreground">© {year} {name} - Todos los derechos reservados.</p>
      </div>
    </footer>
  )
}
