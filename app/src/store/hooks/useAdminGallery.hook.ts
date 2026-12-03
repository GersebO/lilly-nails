import { useAdminGalleryStore } from '@/store/zustand/adminGallery.store'

export function useAdminGallery() {
  const isLoading = useAdminGalleryStore((s) => s.isLoading)
  const hasError = useAdminGalleryStore((s) => s.hasError)
  const errorMessage = useAdminGalleryStore((s) => s.errorMessage)
  const fieldErrors = useAdminGalleryStore((s) => s.fieldErrors)
  const galleryList = useAdminGalleryStore((s) => s.galleryList)
  const galleryGetAll = useAdminGalleryStore((s) => s.galleryGetAll)
  const gallerySave = useAdminGalleryStore((s) => s.gallerySave)
  const galleryRemove = useAdminGalleryStore((s) => s.galleryRemove)
  const galleryClearError = useAdminGalleryStore((s) => s.galleryClearError)

  return { isLoading, hasError, errorMessage, fieldErrors, galleryList, galleryGetAll, gallerySave, galleryRemove, galleryClearError }
}
