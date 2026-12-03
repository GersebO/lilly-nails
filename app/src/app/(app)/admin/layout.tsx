import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AdminShell } from '@/components/layout/AdminShell'
import { AuthGuard } from '@/components/layout/AuthGuard'
import { Spinner } from '@/components/ui/atoms/spinner'

export const metadata: Metadata = { title: 'Panel | lilly.nails.05', robots: { index: false, follow: false } }

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<Spinner />}>
      <AuthGuard roles={['admin']}>
        <AdminShell>{children}</AdminShell>
      </AuthGuard>
    </Suspense>
  )
}
