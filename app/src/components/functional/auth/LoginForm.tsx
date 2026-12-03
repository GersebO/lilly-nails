'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { LoginFormView } from '@/components/ui/organisms/login-form'
import { useAuth } from '@/store/hooks/useAuth.hook'
import { safeNextPath } from '@/utils/redirect'

export function LoginForm() {
  const { user, isInitialized, isLoading, errorMessage, fieldErrors, authLogin, authRestoreSession } = useAuth()
  const router = useRouter()
  const next = safeNextPath(useSearchParams().get('next'))
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  useEffect(() => {
    if (!isInitialized) void authRestoreSession()
  }, [isInitialized, authRestoreSession])

  // Con sesión abierta no se vuelve a pedir la contraseña
  useEffect(() => {
    if (user) router.replace(next)
  }, [user, router, next])

  const handleSubmit = () => {
    const found = {
      ...(!values.email.trim() && { email: 'Escribe tu correo' }),
      ...(!values.password && { password: 'Escribe tu contraseña' }),
    }
    setErrors(found)
    if (Object.keys(found).length === 0) void authLogin({ email: values.email.trim(), password: values.password })
  }

  return (
    <LoginFormView
      email={values.email}
      password={values.password}
      errors={{ ...fieldErrors, ...errors }}
      errorMessage={errorMessage}
      isLoading={isLoading}
      onChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
      onSubmit={handleSubmit}
    />
  )
}
