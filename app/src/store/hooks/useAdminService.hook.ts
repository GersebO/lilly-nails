import { useAdminServiceStore } from '@/store/zustand/adminService.store'

export function useAdminService() {
  const isLoading = useAdminServiceStore((s) => s.isLoading)
  const hasError = useAdminServiceStore((s) => s.hasError)
  const errorMessage = useAdminServiceStore((s) => s.errorMessage)
  const fieldErrors = useAdminServiceStore((s) => s.fieldErrors)
  const serviceList = useAdminServiceStore((s) => s.serviceList)
  const serviceGetAll = useAdminServiceStore((s) => s.serviceGetAll)
  const serviceUpsert = useAdminServiceStore((s) => s.serviceUpsert)
  const serviceRemove = useAdminServiceStore((s) => s.serviceRemove)
  const serviceClearError = useAdminServiceStore((s) => s.serviceClearError)

  return { isLoading, hasError, errorMessage, fieldErrors, serviceList, serviceGetAll, serviceUpsert, serviceRemove, serviceClearError }
}
