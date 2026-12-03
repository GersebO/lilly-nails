import { create } from 'zustand'
import type { IBookingRequest, IBookingUpsertPayload } from '@/store/interfaces/bookingRequest.interface'
import { bookingRequestService } from '@/store/services/bookingRequest.service'
import { IDLE, LOADING, NO_ERROR, failed, type IRequestState } from './request'

interface AdminBookingState extends IRequestState {
  /** null mientras no se haya cargado. */
  bookingList: IBookingRequest[] | null
  bookingGetAll: () => Promise<void>
  bookingUpsert: (payload: IBookingUpsertPayload) => Promise<boolean>
  bookingRemove: (id: string) => Promise<boolean>
  bookingClearError: () => void
}

export const useAdminBookingStore = create<AdminBookingState>((set) => ({
  ...IDLE,
  bookingList: null,

  bookingGetAll: async () => {
    set(LOADING)
    try {
      const { data } = await bookingRequestService.getAll()
      set({ ...IDLE, bookingList: data.data ?? [] })
    } catch (err) {
      set(failed(err, 'No se pudieron cargar las solicitudes'))
    }
  },

  bookingUpsert: async (payload) => {
    set(LOADING)
    try {
      const { data } = await bookingRequestService.upsert(payload)
      const saved = data.data!
      set((state) => ({ ...IDLE, bookingList: state.bookingList?.map((b) => (b.id === saved.id ? saved : b)) ?? null }))
      return true
    } catch (err) {
      set(failed(err, 'No se pudo guardar la solicitud'))
      return false
    }
  },

  bookingRemove: async (id) => {
    set(LOADING)
    try {
      const { data } = await bookingRequestService.remove(id)
      set({ ...IDLE, bookingList: data.data ?? [] })
      return true
    } catch (err) {
      set(failed(err, 'No se pudo borrar la solicitud'))
      return false
    }
  },

  bookingClearError: () => set(NO_ERROR),
}))
