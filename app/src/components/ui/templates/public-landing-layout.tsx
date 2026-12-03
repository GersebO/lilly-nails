import * as React from 'react'
import { Logo } from '@/components/ui/atoms/logo'

export interface PublicLandingLayoutProps {
  /** Marca del sitio. */
  brand: { name: string; subtitle: string }
  /** Barra de navegación; recibe la marca ya armada. */
  navbar: (brand: React.ReactNode) => React.ReactNode
  /** Secciones de la página. */
  children: React.ReactNode
  /** Pie. */
  footer: React.ReactNode
}

export function PublicLandingLayout({ brand, navbar, children, footer }: PublicLandingLayoutProps) {
  return (
    <div data-slot="public-landing-layout" className="min-h-screen">
      {navbar(<Logo name={brand.name} subtitle={brand.subtitle} />)}
      <main>{children}</main>
      {footer}
    </div>
  )
}
