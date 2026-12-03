import { useShallow } from 'zustand/react/shallow'
import { useAdminGalleryStore } from '@/store/zustand/adminGallery.store'

export function useAdminGallery() {
  return useAdminGalleryStore(useShallow((state) => state))
}
