import { useGalleryItemStore } from '@/store/zustand/galleryItem.store'

export function useGalleryItem() {
  const galleryItemList = useGalleryItemStore((s) => s.galleryItemList)
  const isLoading = useGalleryItemStore((s) => s.isLoading)
  const hasError = useGalleryItemStore((s) => s.hasError)
  const galleryItemGetPublic = useGalleryItemStore((s) => s.galleryItemGetPublic)

  return { galleryItemList, isLoading, hasError, galleryItemGetPublic }
}
