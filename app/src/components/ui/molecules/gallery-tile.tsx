import Image from 'next/image'
import { cn } from '@/lib/utils'

export const galleryGradients: Record<string, string> = {
  mint: 'from-pink-100 via-rose-50 to-teal-50',
  lilac: 'from-rose-100 via-purple-50 to-pink-50',
  pink: 'from-pink-200 via-rose-100 to-rose-50',
  sky: 'from-purple-100 via-blue-50 to-pink-100',
  milk: 'from-white via-rose-50 to-pink-50',
  gold: 'from-amber-100 via-yellow-50 to-rose-100',
  slate: 'from-slate-200 via-rose-100 to-purple-100',
  blush: 'from-pink-100 via-rose-50 to-purple-50',
}

export interface GalleryTileProps {
  /** Título del trabajo. */
  title: string
  /** Texto corto bajo el título. */
  subtitle: string
  /** Emoji que se muestra cuando no hay foto. */
  emoji: string
  /** Clave del degradado de fondo. */
  gradientKey: string
  /** URL de la foto, si existe. */
  imageUrl?: string
  /** Al abrir el detalle. */
  onOpen: () => void
}

export function GalleryTile({ title, subtitle, emoji, gradientKey, imageUrl, onOpen }: GalleryTileProps) {
  return (
    <button
      type="button"
      data-slot="gallery-tile"
      onClick={onOpen}
      aria-label={`Ver detalle de ${title}`}
      className={cn('relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br p-3 text-center shadow-sm outline-none transition hover:shadow-soft focus-visible:ring-3 focus-visible:ring-ring/60', galleryGradients[gradientKey] ?? galleryGradients.blush)}
    >
      {imageUrl ? (
        <Image src={imageUrl} alt={title} fill unoptimized loading="lazy" className="object-cover" />
      ) : (
        <>
          <span aria-hidden className="mb-2 text-4xl">{emoji}</span>
          <span className="font-display text-sm font-semibold text-foreground">{title}</span>
          <span className="text-xs text-muted-foreground">{subtitle}</span>
        </>
      )}
    </button>
  )
}
