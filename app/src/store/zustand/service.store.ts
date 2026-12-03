import { create } from 'zustand'
import { serviceService } from '@/store/services/service.service'
import type { IService } from '@/store/interfaces/service.interface'
import { parseApiError } from '@/utils/apiError'

interface ServiceState {
  /** null mientras la API no haya respondido. */
  serviceList: IService[] | null
  isLoading: boolean
  hasError: boolean
  errorMessage: string
  serviceGetPublic: () => Promise<void>
}

export const useServiceStore = create<ServiceState>((set) => ({
  serviceList: null,
  isLoading: false,
  hasError: false,
  errorMessage: '',

  serviceGetPublic: async () => {
    set({ isLoading: true, hasError: false, errorMessage: '' })
    try {
      const { data } = await serviceService.getPublic()
      set({ serviceList: data.data, isLoading: false })
    } catch (err) {
      set({ isLoading: false, hasError: true, errorMessage: parseApiError(err).message })
    }
  },
}))
