import { useSettingStore } from '@/store/zustand/setting.store'

export function useSetting() {
  const settings = useSettingStore((s) => s.settings)
  const isLoading = useSettingStore((s) => s.isLoading)
  const hasError = useSettingStore((s) => s.hasError)
  const settingGetPublic = useSettingStore((s) => s.settingGetPublic)

  return { settings, isLoading, hasError, settingGetPublic }
}
