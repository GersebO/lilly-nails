'use client'

import { useState } from 'react'
import { PhotoPicker } from '@/components/ui/molecules/photo-picker'
import { FieldsForm, type FieldDefinition, type FieldValues } from '@/components/ui/organisms/fields-form'
import { useAdminGallery } from '@/store/hooks/useAdminGallery.hook'
import type { IGalleryItem } from '@/store/interfaces/galleryItem.interface'
import { parsePosition } from '@/utils/adminForms'
import { PHOTO_TYPES, photoUrl } from '@/utils/photo'
import { usePhotoPick } from '@/utils/usePhotoPick'

const FIELDS: FieldDefinition[] = [
  { name: 'title', label: 'Título' },
  { name: 'subtitle', label: 'Texto corto' },
  { name: 'description', label: 'Descripción', type: 'textarea' },
  { name: 'sortOrder', label: 'Posición en la galería', type: 'numeric', hint: 'El número menor aparece primero' },
  { name: 'published', label: 'Publicada en el sitio', type: 'checkbox' },
]

export function GalleryEditor({ item, nextOrder, onSaved }: { item: IGalleryItem | null; nextOrder: number; onSaved: () => void }) {
  const { isLoading, errorMessage, fieldErrors, gallerySave } = useAdminGallery()
  const photo = usePhotoPick()
  const [values, setValues] = useState<FieldValues>(() => ({
    title: item?.title ?? '',
    subtitle: item?.subtitle ?? '',
    description: item?.description ?? '',
    sortOrder: String(item?.sortOrder ?? nextOrder),
    published: item?.published ?? true,
  }))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = () => {
    const data = {
      title: String(values.title).trim(),
      subtitle: String(values.subtitle).trim(),
      description: String(values.description).trim(),
      sortOrder: parsePosition(String(values.sortOrder)),
      published: Boolean(values.published),
    }
    const found = {
      ...(!data.title && { title: 'Escribe un título' }),
      ...(Number.isNaN(data.sortOrder) && { sortOrder: 'La posición es un número' }),
      ...(!item && !photo.file && { photo: 'Elige una foto' }),
    }
    setErrors(found)
    if (Object.keys(found).length > 0) return
    const request = photo.file ? gallerySave({ ...data, id: item?.id, photo: photo.file }) : gallerySave({ ...data, id: item!.id })
    void request.then((done) => done && onSaved())
  }

  return (
    <div className="space-y-4">
      <PhotoPicker
        id="gallery-photo"
        label={item?.imagePath || photo.file ? 'Cambiar foto' : 'Elegir foto'}
        accept={PHOTO_TYPES}
        imageUrl={photo.previewUrl ?? photoUrl(item?.thumbPath)}
        fileName={photo.file?.name}
        error={photo.error || errors.photo}
        onPick={photo.choose}
      />
      <FieldsForm
        idPrefix="gallery"
        fields={FIELDS}
        values={values}
        errors={{ ...fieldErrors, ...errors }}
        errorMessage={errorMessage}
        isSaving={isLoading}
        onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
