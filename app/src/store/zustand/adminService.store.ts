import { create } from 'zustand'
import type { IService, IServiceUpsertPayload } from '@/store/interfaces/service.interface'
import { serviceService } from '@/store/services/service.service'
import { IDLE, LOADING, NO_ERROR, failed, type IRequestState } from './request'

interface AdminServiceState extends IRequestState {
  serviceList: IService[] | null
  serviceGetAll: () => Promise<void>
  serviceUpsert: (payload: IServiceUpsertPayload) => Promise<boolean>
  serviceRemove: (id: string) => Promise<boolean>
  serviceClearError: () => void
}

const byOrder = (a: IService, b: IService) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)

export const useAdminServiceStore = create<AdminServiceState>((set) => ({
  ...IDLE,
  serviceList: null,

  serviceGetAll: async () => {
    set(LOADING)
    try {
      const { data } = await serviceService.getAll()
      set({ ...IDLE, serviceList: data.data ?? [] })
    } catch (err) {
      set(failed(err, 'No se pudieron cargar los servicios'))
    }
  },

  serviceUpsert: async (payload) => {
    set(LOADING)
    try {
      const { data } = await serviceService.upsert(payload)
      const saved = data.data!
      set((state) => ({ ...IDLE, serviceList: [...(state.serviceList ?? []).filter((s) => s.id !== saved.id), saved].sort(byOrder) }))
      return true
    } catch (err) {
      set(failed(err, 'No se pudo guardar el servicio'))
      return false
    }
  },

  serviceRemove: async (id) => {
    set(LOADING)
    try {
      const { data } = await serviceService.remove(id)
      set({ ...IDLE, serviceList: data.data ?? [] })
      return true
    } catch (err) {
      set(failed(err, 'No se pudo borrar el servicio'))
      return false
    }
  },

  serviceClearError: () => set(NO_ERROR),
}))
