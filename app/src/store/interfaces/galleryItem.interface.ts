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
