import { useAdminBookingStore } from '@/store/zustand/adminBooking.store'

export function useAdminBooking() {
  const isLoading = useAdminBookingStore((s) => s.isLoading)
  const hasError = useAdminBookingStore((s) => s.hasError)
  const errorMessage = useAdminBookingStore((s) => s.errorMessage)
  const fieldErrors = useAdminBookingStore((s) => s.fieldErrors)
  const bookingList = useAdminBookingStore((s) => s.bookingList)
  const bookingGetAll = useAdminBookingStore((s) => s.bookingGetAll)
  const bookingUpsert = useAdminBookingStore((s) => s.bookingUpsert)
  const bookingRemove = useAdminBookingStore((s) => s.bookingRemove)
  const bookingClearError = useAdminBookingStore((s) => s.bookingClearError)

  return { isLoading, hasError, errorMessage, fieldErrors, bookingList, bookingGetAll, bookingUpsert, bookingRemove, bookingClearError }
}
