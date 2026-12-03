import { useServiceStore } from '@/store/zustand/service.store'

export function useService() {
  const serviceList = useServiceStore((s) => s.serviceList)
  const isLoading = useServiceStore((s) => s.isLoading)
  const hasError = useServiceStore((s) => s.hasError)
  const serviceGetPublic = useServiceStore((s) => s.serviceGetPublic)

  return { serviceList, isLoading, hasError, serviceGetPublic }
}
