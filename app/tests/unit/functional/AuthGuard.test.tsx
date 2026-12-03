import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthGuard } from '@/components/layout/AuthGuard'
import { useAuthStore } from '@/store/zustand/auth.store'
import { refreshAccessToken } from '@/utils/api'

const replace = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }), usePathname: () => '/admin/services' }))

describe('AuthGuard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.getState().clearSession()
    useAuthStore.setState({ isInitialized: false })
  })
  afterEach(cleanup)

  it('sin sesión no muestra el contenido y lleva al ingreso', async () => {
    vi.mocked(refreshAccessToken).mockRejectedValue(new Error('401'))
    render(<AuthGuard roles={['admin']}>Secreto</AuthGuard>)
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/admin/login?next=%2Fadmin%2Fservices'))
    expect(screen.queryByText('Secreto')).toBeNull()
  })

  it('con otro rol tampoco', async () => {
    useAuthStore.setState({ isInitialized: true, user: { id: 'u', email: 'a@b.cl', role: 'viewer' } })
    render(<AuthGuard roles={['admin']}>Secreto</AuthGuard>)
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/'))
    expect(screen.queryByText('Secreto')).toBeNull()
  })

  it('con sesión de administradora muestra el contenido', () => {
    useAuthStore.setState({ isInitialized: true, user: { id: 'u', email: 'a@b.cl', role: 'admin' } })
    render(<AuthGuard roles={['admin']}>Secreto</AuthGuard>)
    expect(screen.getByText('Secreto')).toBeTruthy()
  })
})
