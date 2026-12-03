import { useShallow } from 'zustand/react/shallow'
import { useAdminSettingStore } from '@/store/zustand/adminSetting.store'

export function useAdminSetting() {
  return useAdminSettingStore(useShallow((state) => state))
}
