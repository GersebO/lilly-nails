'use client'

import * as React from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { BrandIcon } from '@/components/ui/atoms/brand-icon'
import { Button } from '@/components/ui/atoms/button'

export interface PublicNavbarProps {
  /** Marca (la entrega el template). */
  brand: React.ReactNode
  /** Anclas de la página. */
  links: { href: string; label: string }[]
  /** Perfil de Instagram. */
  instagramUrl: string
  /** Abre la solicitud de cita. */
  onBook: () => void
}

export function PublicNavbar({ brand, links, instagramUrl, onBook }: PublicNavbarProps) {
  const [open, setOpen] = React.useState(false)
  return (
    <div data-slot="public-navbar" className="frosted-glass sticky top-0 z-40 border-b border-border @container/nav" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <nav aria-label="Principal" className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="#inicio" className="min-w-0">{brand}</Link>
        <ul className="hidden items-center gap-5 text-sm font-medium @4xl/nav:flex">
          {links.map((link) => <li key={link.href}><Link href={link.href} className="hover:text-primary">{link.label}</Link></li>)}
        </ul>
        <div className="flex shrink-0 items-center gap-2">
          <Button asChild variant="soft" size="icon">
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><BrandIcon name="instagram" /></a>
          </Button>
          <Button size="sm" className="hidden @4xl/nav:inline-flex" onClick={onBook}><BrandIcon name="whatsapp" />Agendar Cita</Button>
          <Button variant="ghost" size="icon" className="@4xl/nav:hidden" aria-expanded={open} aria-label="Menú" onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </Button>
        </div>
      </nav>
      {open && (
        <div className="space-y-1 border-t border-border bg-card px-4 py-3 @4xl/nav:hidden">
          {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-2 font-medium hover:bg-muted">{link.label}</Link>)}
          <Button className="mt-2 w-full" onClick={() => { setOpen(false); onBook() }}><BrandIcon name="whatsapp" />Agendar Cita</Button>
        </div>
      )}
    </div>
  )
}
