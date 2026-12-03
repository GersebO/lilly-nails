'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Spinner } from '@/components/ui/atoms/spinner'
import { useAuth } from '@/store/hooks/useAuth.hook'
import type { UserRole } from '@/store/interfaces/response.interface'

/** Evita mostrar el panel sin sesión. La seguridad real está en la API. */
export function AuthGuard({ children, roles }: { children: React.ReactNode; roles?: UserRole[] }) {
  const { user, isInitialized, authRestoreSession } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const isAllowed = user !== null && (!roles || roles.includes(user.role))

  useEffect(() => {
    if (!isInitialized) void authRestoreSession()
  }, [isInitialized, authRestoreSession])

  useEffect(() => {
    if (!isInitialized || isAllowed) return
    router.replace(user ? '/' : `/admin/login?next=${encodeURIComponent(pathname)}`)
  }, [isInitialized, isAllowed, user, router, pathname])

  if (!isInitialized || !isAllowed) return <Spinner label="Comprobando la sesión" />
  return <>{children}</>
}
