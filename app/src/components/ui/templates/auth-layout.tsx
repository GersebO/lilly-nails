import * as React from 'react'
import { Logo } from '@/components/ui/atoms/logo'

export interface AuthLayoutProps {
  /** Marca del sitio. */
  brand: { name: string; subtitle: string }
  /** Título de la pantalla. */
  title: string
  /** Formulario. */
  children: React.ReactNode
}

export function AuthLayout({ brand, title, children }: AuthLayoutProps) {
  return (
    <main data-slot="auth-layout" className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6 rounded-3xl border border-border bg-card p-6 shadow-soft">
        <div className="flex justify-center"><Logo name={brand.name} subtitle={brand.subtitle} /></div>
        <h1 className="text-center font-display text-2xl font-bold text-foreground">{title}</h1>
        {children}
      </div>
    </main>
  )
}
