import { create } from 'zustand'
import type { IPublicSettings, ISettingUpsertPayload } from '@/store/interfaces/setting.interface'
import { settingService } from '@/store/services/setting.service'
import { IDLE, LOADING, NO_ERROR, failed, type IRequestState } from './request'

interface AdminSettingState extends IRequestState {
  /** Configuración como objeto clave → valor; null mientras no se haya cargado. */
  values: Partial<IPublicSettings> | null
  settingGetAll: () => Promise<void>
  settingSave: (payloads: ISettingUpsertPayload[]) => Promise<boolean>
  /** null quita la foto. */
  settingSetProfilePhoto: (photo: File | null) => Promise<boolean>
  settingClearError: () => void
}

export const useAdminSettingStore = create<AdminSettingState>((set) => ({
  ...IDLE,
  values: null,

  settingGetAll: async () => {
    set(LOADING)
    try {
      const { data } = await settingService.getAll()
      set({ ...IDLE, values: Object.fromEntries((data.data ?? []).map((s) => [s.key, s.value])) })
    } catch (err) {
      set(failed(err, 'No se pudo cargar la información'))
    }
  },

  settingSave: async (payloads) => {
    set(LOADING)
    try {
      // En orden: si una falla, las anteriores ya quedaron guardadas y se muestran así
      for (const payload of payloads) {
        const { data } = await settingService.upsert(payload)
        set((state) => ({ values: { ...state.values, [data.data!.key]: data.data!.value } }))
      }
      set(IDLE)
      return true
    } catch (err) {
      set(failed(err, 'No se pudo guardar'))
      return false
    }
  },

  settingSetProfilePhoto: async (photo) => {
    set(LOADING)
    try {
      const { data } = photo ? await settingService.uploadProfilePhoto(photo) : await settingService.removeProfilePhoto()
      set((state) => ({ ...IDLE, values: { ...state.values, profileImagePath: data.data!.value as string | null } }))
      return true
    } catch (err) {
      set(failed(err, 'No se pudo guardar la foto'))
      return false
    }
  },

  settingClearError: () => set(NO_ERROR),
}))
