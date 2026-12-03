import type { Metadata } from 'next'
import { Suspense } from 'react'
import { LoginForm } from '@/components/functional/auth/LoginForm'
import { Spinner } from '@/components/ui/atoms/spinner'
import { AuthLayout } from '@/components/ui/templates/auth-layout'

export const metadata: Metadata = { title: 'Entrar | lilly.nails.05', robots: { index: false, follow: false } }

export default function LoginPage() {
  return (
    <AuthLayout brand={{ name: 'lilly.nails.05', subtitle: 'Panel' }} title="Entrar al panel">
      <Suspense fallback={<Spinner />}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  )
}
