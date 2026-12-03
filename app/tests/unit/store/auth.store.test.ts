import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/store/zustand/auth.store'
import { api, refreshAccessToken } from '@/utils/api'
import { safeNextPath } from '@/utils/redirect'
import { createApiError } from '../../helpers/apiError'

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
const token = `${encode({ alg: 'HS256' })}.${encode({ sub: 'u1', email: 'a@b.cl', role: 'admin' })}.firma`

describe('useAuthStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.getState().clearSession()
    useAuthStore.setState({ isInitialized: false })
  })

  it('al entrar guarda el usuario del token', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { success: true, data: { accessToken: token } } })
    await expect(useAuthStore.getState().authLogin({ email: 'a@b.cl', password: 'x' })).resolves.toBe(true)
    expect(useAuthStore.getState().user).toEqual({ id: 'u1', email: 'a@b.cl', role: 'admin' })
  })

  it('muestra el mensaje del backend y los errores por campo', async () => {
    vi.mocked(api.post).mockRejectedValue(createApiError(400, 'Datos de entrada inválidos', [{ field: 'email', message: 'El correo no es válido' }]))
    await expect(useAuthStore.getState().authLogin({ email: 'x', password: 'x' })).resolves.toBe(false)
    expect(useAuthStore.getState()).toMatchObject({ user: null, errorMessage: 'Datos de entrada inválidos', fieldErrors: { email: 'El correo no es válido' } })
  })

  it('sin cookie válida queda sin sesión, ya inicializado', async () => {
    vi.mocked(refreshAccessToken).mockRejectedValue(createApiError(401, 'No hay una sesión abierta'))
    await useAuthStore.getState().authRestoreSession()
    expect(useAuthStore.getState()).toMatchObject({ user: null, isInitialized: true })
  })

  it('al salir limpia la sesión aunque la API falle', async () => {
    useAuthStore.getState().setAccessToken(token)
    vi.mocked(api.post).mockRejectedValue(new Error('caída'))
    await useAuthStore.getState().authLogout()
    expect(useAuthStore.getState()).toMatchObject({ user: null, accessToken: null })
  })
})

describe('safeNextPath', () => {
  it.each([
    ['/admin/services', '/admin/services'],
    [null, '/admin/bookings'],
    ['https://otro.sitio', '/admin/bookings'],
    ['//otro.sitio', '/admin/bookings'],
    ['/admin/login', '/admin/bookings'],
  ])('%s → %s', (next, expected) => {
    expect(safeNextPath(next)).toBe(expected)
  })
})
