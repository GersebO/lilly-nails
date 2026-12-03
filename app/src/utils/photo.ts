import { config } from './config'

export const MAX_PHOTO_BYTES = 10 * 1024 * 1024
export const PHOTO_TYPES = 'image/jpeg,image/png,image/webp,image/heic,image/heif'

/** Aviso antes de subir; la API vuelve a revisar el archivo por su contenido. */
export const photoError = (file: File) => (file.size > MAX_PHOTO_BYTES ? 'La foto supera los 10 MB' : '')

export const photoUrl = (path: string | null | undefined) => (path ? `${config.assetsUrl}${path}` : undefined)
