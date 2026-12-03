import { useEffect, useState } from 'react'
import { photoError } from './photo'

/** Foto elegida en el teléfono, con su vista previa mientras no se sube. */
export function usePhotoPick() {
  const [pick, setPick] = useState<{ file: File; url: string } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => () => { if (pick) URL.revokeObjectURL(pick.url) }, [pick])

  const choose = (file: File | null) => {
    const found = file ? photoError(file) : ''
    setError(found)
    setPick(file && !found ? { file, url: URL.createObjectURL(file) } : null)
  }

  return { file: pick?.file ?? null, previewUrl: pick?.url, error, choose }
}
