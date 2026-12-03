'use client'

import { Button } from '@/components/ui/atoms/button'
import { PhotoPicker } from '@/components/ui/molecules/photo-picker'
import { useAdminSetting } from '@/store/hooks/useAdminSetting.hook'
import { PHOTO_TYPES, photoUrl } from '@/utils/photo'
import { usePhotoPick } from '@/utils/usePhotoPick'

export function ProfilePhotoEditor({ currentPath, onSaved }: { currentPath: string | null; onSaved: () => void }) {
  const { isLoading, errorMessage, settingSetProfilePhoto } = useAdminSetting()
  const photo = usePhotoPick()
  const save = (file: File | null) => void settingSetProfilePhoto(file).then((done) => done && onSaved())

  return (
    <div className="space-y-3">
      <PhotoPicker
        id="profile-photo"
        label={currentPath || photo.file ? 'Cambiar foto' : 'Elegir foto'}
        accept={PHOTO_TYPES}
        imageUrl={photo.previewUrl ?? photoUrl(currentPath)}
        fileName={photo.file?.name}
        error={photo.error || errorMessage}
        onPick={photo.choose}
      />
      <Button size="lg" className="w-full" disabled={!photo.file || isLoading} onClick={() => save(photo.file)}>{isLoading ? 'Guardando…' : 'Guardar foto'}</Button>
      {currentPath && <Button variant="ghost" size="sm" className="w-full" disabled={isLoading} onClick={() => save(null)}>Quitar foto</Button>}
    </div>
  )
}
