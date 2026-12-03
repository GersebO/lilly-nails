import { create } from 'zustand'
import { settingService } from '@/store/services/setting.service'
import type { IPublicSettings } from '@/store/interfaces/setting.interface'
import { parseApiError } from '@/utils/apiError'

interface SettingState {
  /** null mientras la API no haya respondido. */
  settings: Partial<IPublicSettings> | null
  isLoading: boolean
  hasError: boolean
  errorMessage: string
  settingGetPublic: () => Promise<void>
}

export const useSettingStore = create<SettingState>((set) => ({
  settings: null,
  isLoading: false,
  hasError: false,
  errorMessage: '',

  settingGetPublic: async () => {
    set({ isLoading: true, hasError: false, errorMessage: '' })
    try {
      const { data } = await settingService.getPublic()
      set({ settings: data.data, isLoading: false })
    } catch (err) {
      set({ isLoading: false, hasError: true, errorMessage: parseApiError(err).message })
    }
  },
}))
