// Sincronizar con: api/src/interfaces/models/galleryItem.ts
export interface IGalleryItem {
  id: string
  title: string
  subtitle: string
  description: string
  imagePath: string | null
  thumbPath: string | null
  emoji: string
  gradientKey: string
  published: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string | null
}

// Sincronizar con: api/src/schemas/galleryItem.ts
export interface IGalleryEditPayload {
  id: string
  title: string
  subtitle: string
  description: string
  sortOrder: number
  published: boolean
}

/** Foto nueva (sin id) o reemplazo de la foto de un trabajo. */
export type IGalleryUploadPayload = Omit<IGalleryEditPayload, 'id'> & { id?: string; photo: File }
