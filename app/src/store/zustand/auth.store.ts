import { jwtDecode } from 'jwt-decode'
import { create } from 'zustand'
import type { IAuthUser, ILoginPayload, ITokenPayload } from '@/store/interfaces/auth.interface'
import { authService } from '@/store/services/auth.service'
import { registerAuthHandlers } from '@/utils/api'
import { parseApiError } from '@/utils/apiError'

interface AuthState {
  accessToken: string | null
  user: IAuthUser | null
  /** true cuando terminó el intento de recuperar la sesión. */
  isInitialized: boolean
  isLoading: boolean
  hasError: boolean
  errorMessage: string
  fieldErrors: Record<string, string>
  authLogin: (payload: ILoginPayload) => Promise<boolean>
  authLogout: () => Promise<void>
  authRestoreSession: () => Promise<void>
  setAccessToken: (token: string) => void
  clearSession: () => void
}

function session(token: string) {
  const { sub, email, role } = jwtDecode<ITokenPayload>(token)
  return { accessToken: token, user: { id: sub, email, role } }
}

const EMPTY = { accessToken: null, user: null, isLoading: false, hasError: false, errorMessage: '', fieldErrors: {} }

export const useAuthStore = create<AuthState>((set) => ({
  ...EMPTY,
  isInitialized: false,

  authLogin: async (payload) => {
    set({ isLoading: true, hasError: false, errorMessage: '', fieldErrors: {} })
    try {
      const { data } = await authService.login(payload)
      set({ ...session(data.data!.accessToken), isLoading: false, isInitialized: true })
      return true
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err, 'No se pudo entrar')
      set({ isLoading: false, hasError: true, errorMessage: message, fieldErrors })
      return false
    }
  },

  authLogout: async () => {
    try {
      await authService.logout()
    } catch {
      // La sesión local se limpia aunque la API falle
    } finally {
      set(EMPTY)
    }
  },

  authRestoreSession: async () => {
    try {
      set(session(await authService.refresh()))
    } catch {
      set({ accessToken: null, user: null })
    } finally {
      set({ isInitialized: true })
    }
  },

  setAccessToken: (token) => set(session(token)),
  clearSession: () => set(EMPTY),
}))

registerAuthHandlers({
  getAccessToken: () => useAuthStore.getState().accessToken,
  onTokenRefreshed: (token) => useAuthStore.getState().setAccessToken(token),
  onSessionExpired: () => useAuthStore.getState().clearSession(),
})
