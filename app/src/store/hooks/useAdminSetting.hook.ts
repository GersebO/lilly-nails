import { useAdminSettingStore } from '@/store/zustand/adminSetting.store'

export function useAdminSetting() {
  const isLoading = useAdminSettingStore((s) => s.isLoading)
  const hasError = useAdminSettingStore((s) => s.hasError)
  const errorMessage = useAdminSettingStore((s) => s.errorMessage)
  const fieldErrors = useAdminSettingStore((s) => s.fieldErrors)
  const values = useAdminSettingStore((s) => s.values)
  const settingGetAll = useAdminSettingStore((s) => s.settingGetAll)
  const settingSave = useAdminSettingStore((s) => s.settingSave)
  const settingSetProfilePhoto = useAdminSettingStore((s) => s.settingSetProfilePhoto)
  const settingClearError = useAdminSettingStore((s) => s.settingClearError)

  return { isLoading, hasError, errorMessage, fieldErrors, values, settingGetAll, settingSave, settingSetProfilePhoto, settingClearError }
}
