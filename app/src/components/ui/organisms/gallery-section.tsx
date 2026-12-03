'use client'

import * as React from 'react'
import { Button } from '@/components/ui/atoms/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/atoms/dialog'
import { GalleryTile, galleryGradients, type GalleryTileProps } from '@/components/ui/molecules/gallery-tile'
import { SectionHeading } from '@/components/ui/molecules/section-heading'
import { cn } from '@/lib/utils'

export type GalleryWork = Omit<GalleryTileProps, 'onOpen'> & {
  key: string
  description: string
  /** Foto grande para el detalle. */
  fullImageUrl?: string
}

export interface GallerySectionProps {
  /** Trabajos publicados. */
  works: GalleryWork[]
  /** Perfil de Instagram. */
  instagramUrl: string
  /** Usuario de Instagram con @. */
  handle: string
  /** "Pedir este estilo". */
  onRequestStyle: (title: string) => void
}

export function GallerySection({ works, instagramUrl, handle, onRequestStyle }: GallerySectionProps) {
  const [selected, setSelected] = React.useState<GalleryWork | null>(null)
  return (
    <section id="galeria" data-slot="gallery-section" className="scroll-mt-20 py-14 @container/gallery">
      <div className="mx-auto max-w-6xl space-y-8 px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading align="left" eyebrow="Inspiración Real" title="Galería de Trabajos" description="Diseños hechos con delicadeza en el estudio de San Joaquín." />
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary hover:underline">Ver más en Instagram {handle} →</a>
        </div>
        <div className="grid grid-cols-2 gap-4 @2xl/gallery:grid-cols-3 @5xl/gallery:grid-cols-4">
          {works.map((work) => (
            <GalleryTile key={work.key} title={work.title} subtitle={work.subtitle} emoji={work.emoji} gradientKey={work.gradientKey} imageUrl={work.imageUrl} onOpen={() => setSelected(work)} />
          ))}
        </div>
      </div>
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        {selected && (
          <DialogContent className="text-center">
            <div className={cn('relative mb-4 flex h-44 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-tr text-5xl', selected.imageUrl && 'h-80', galleryGradients[selected.gradientKey] ?? galleryGradients.blush)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {selected.imageUrl ? <img src={selected.fullImageUrl ?? selected.imageUrl} alt={selected.title} className="size-full object-contain" /> : <span aria-hidden>{selected.emoji}</span>}
            </div>
            <DialogTitle>{selected.title}</DialogTitle>
            <DialogDescription className="mt-2 mb-5">{selected.description}</DialogDescription>
            <Button className="w-full" onClick={() => { setSelected(null); onRequestStyle(selected.title) }}>Pedir este estilo</Button>
          </DialogContent>
        )}
      </Dialog>
    </section>
  )
}
