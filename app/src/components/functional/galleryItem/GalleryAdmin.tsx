'use client'

import { useEffect, useState } from 'react'
import { AdminList } from '@/components/ui/organisms/admin-list'
import { EditorDialog } from '@/components/ui/organisms/editor-dialog'
import { useAdminGallery } from '@/store/hooks/useAdminGallery.hook'
import { photoUrl } from '@/utils/photo'
import { GalleryEditor } from './GalleryEditor'

const NEW = 'nueva'

export function GalleryAdmin() {
  const { galleryList, hasError, errorMessage, galleryGetAll, galleryRemove, galleryClearError } = useAdminGallery()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    void galleryGetAll()
  }, [galleryGetAll])

  const selected = galleryList?.find((g) => g.id === selectedId) ?? null
  const isOpen = selectedId === NEW || selected !== null
  const select = (id: string | null) => { galleryClearError(); setSelectedId(id) }

  return (
    <>
      <AdminList
        title="Galería"
        items={galleryList?.map((g) => ({
          id: g.id,
          title: g.title,
          detail: g.subtitle || g.description,
          meta: g.imagePath ? undefined : 'Sin foto: se muestra un dibujo',
          badge: g.published ? { label: 'Publicada', variant: 'success' as const } : { label: 'Oculta', variant: 'warning' as const },
          thumb: { imageUrl: photoUrl(g.thumbPath), emoji: g.emoji },
        })) ?? null}
        emptyMessage="Aún no hay trabajos"
        errorMessage={hasError && !isOpen ? errorMessage : undefined}
        createLabel="Subir foto"
        onCreate={() => select(NEW)}
        onSelect={select}
        onRetry={() => void galleryGetAll()}
      />
      <EditorDialog
        open={isOpen}
        title={selected ? 'Editar trabajo' : 'Nueva foto'}
        description={selected?.title ?? 'Desde la cámara o tus fotos'}
        removeLabel={selected ? 'Borrar trabajo' : undefined}
        onClose={() => select(null)}
        onRemove={() => void galleryRemove(selected!.id).then((done) => done && select(null))}
      >
        {isOpen && (
          <GalleryEditor
            key={selectedId}
            item={selected}
            nextOrder={Math.max(0, ...(galleryList ?? []).map((g) => g.sortOrder)) + 1}
            onSaved={() => select(null)}
          />
        )}
      </EditorDialog>
    </>
  )
}
