import { useShallow } from 'zustand/react/shallow'
import { useAdminServiceStore } from '@/store/zustand/adminService.store'

export function useAdminService() {
  return useAdminServiceStore(useShallow((state) => state))
}
