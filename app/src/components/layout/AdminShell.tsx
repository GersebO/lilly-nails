'use client'

import { usePathname, useRouter } from 'next/navigation'
import { CalendarCheck } from 'lucide-react'
import { AppShell, type ShellItem } from '@/components/ui/templates/app-shell'
import { useAuth } from '@/store/hooks/useAuth.hook'

const ITEMS: ShellItem[] = [
  { id: 'bookings', href: '/admin/bookings', label: 'Solicitudes', icon: CalendarCheck },
]

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { authLogout } = useAuth()

  const handleLogout = async () => {
    await authLogout()
    router.replace('/admin/login')
  }

  return (
    <AppShell
      brand={{ name: 'lilly.nails.05', subtitle: 'Panel' }}
      items={ITEMS}
      activeId={ITEMS.find((item) => pathname.startsWith(item.href))?.id ?? ''}
      onLogout={() => void handleLogout()}
    >
      {children}
    </AppShell>
  )
}
