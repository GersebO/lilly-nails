import { create } from 'zustand'
import { bookingRequestService } from '@/store/services/bookingRequest.service'
import type { IBookingCreatePayload } from '@/store/interfaces/bookingRequest.interface'
import { parseApiError } from '@/utils/apiError'

interface BookingRequestState {
  isLoading: boolean
  hasError: boolean
  errorMessage: string
  bookingRequestCreate: (payload: IBookingCreatePayload) => Promise<boolean>
}

export const useBookingRequestStore = create<BookingRequestState>((set) => ({
  isLoading: false,
  hasError: false,
  errorMessage: '',

  bookingRequestCreate: async (payload) => {
    set({ isLoading: true, hasError: false, errorMessage: '' })
    try {
      await bookingRequestService.createPublic(payload)
      set({ isLoading: false })
      return true
    } catch (err) {
      set({ isLoading: false, hasError: true, errorMessage: parseApiError(err).message })
      return false
    }
  },
}))
