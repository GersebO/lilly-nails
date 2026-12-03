import { useBookingRequestStore } from '@/store/zustand/bookingRequest.store'

export function useBookingRequest() {
  const bookingRequestCreate = useBookingRequestStore((s) => s.bookingRequestCreate)
  return { bookingRequestCreate }
}
