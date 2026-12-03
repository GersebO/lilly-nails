// Claves exactas del jsonb de app.gallery_item_build
export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imagePath: string | null;
  thumbPath: string | null;
  emoji: string;
  gradientKey: string;
  published: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date | null;
}
