import { useShallow } from 'zustand/react/shallow'
import { useAdminBookingStore } from '@/store/zustand/adminBooking.store'

export function useAdminBooking() {
  return useAdminBookingStore(useShallow((state) => state))
}
