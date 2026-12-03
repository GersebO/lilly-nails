import { useAuthStore } from '@/store/zustand/auth.store'

export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const isInitialized = useAuthStore((s) => s.isInitialized)
  const isLoading = useAuthStore((s) => s.isLoading)
  const errorMessage = useAuthStore((s) => s.errorMessage)
  const fieldErrors = useAuthStore((s) => s.fieldErrors)
  const authLogin = useAuthStore((s) => s.authLogin)
  const authLogout = useAuthStore((s) => s.authLogout)
  const authRestoreSession = useAuthStore((s) => s.authRestoreSession)

  return { user, isInitialized, isLoading, errorMessage, fieldErrors, authLogin, authLogout, authRestoreSession }
}
