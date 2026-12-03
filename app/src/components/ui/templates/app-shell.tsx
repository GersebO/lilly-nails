import * as React from 'react'
import Link from 'next/link'
import { LogOut, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/atoms/button'
import { Logo } from '@/components/ui/atoms/logo'
import { cn } from '@/lib/utils'

export interface ShellItem {
  id: string
  href: string
  label: string
  icon: LucideIcon
}

export interface AppShellProps {
  /** Marca del sitio. */
  brand: { name: string; subtitle: string }
  /** Opciones del menú. */
  items: ShellItem[]
  /** Opción activa. */
  activeId: string
  /** Cerrar sesión. */
  onLogout: () => void
  /** Contenido de la pantalla. */
  children: React.ReactNode
}

/** Estructura del panel: barra inferior en celular y menú lateral en pantallas anchas. */
export function AppShell({ brand, items, activeId, onLogout, children }: AppShellProps) {
  const link = (item: ShellItem, className: string) => (
    <Link
      key={item.id}
      href={item.href}
      aria-current={item.id === activeId ? 'page' : undefined}
      className={cn(className, item.id === activeId ? 'bg-secondary font-semibold text-rose-text' : 'text-muted-foreground hover:bg-muted')}
    >
      <item.icon className="size-5" aria-hidden />
      {item.label}
    </Link>
  )

  return (
    <div data-slot="app-shell" className="@container/shell">
      <div className="min-h-dvh @3xl/shell:flex">
        <aside className="hidden w-60 shrink-0 flex-col gap-1 border-r border-border bg-card p-4 @3xl/shell:flex">
          <Logo name={brand.name} subtitle={brand.subtitle} className="mb-4" />
          <nav aria-label="Panel" className="space-y-1">{items.map((item) => link(item, 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm'))}</nav>
          <Button variant="ghost" size="sm" className="mt-auto justify-start" onClick={onLogout}><LogOut aria-hidden />Cerrar sesión</Button>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="frosted-glass sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border px-4 @3xl/shell:hidden">
            <Logo name={brand.name} subtitle={brand.subtitle} />
            <Button variant="ghost" size="icon" aria-label="Cerrar sesión" onClick={onLogout}><LogOut aria-hidden /></Button>
          </header>
          <main className="mx-auto max-w-3xl p-4 pb-28 @3xl/shell:pb-8">{children}</main>
        </div>
      </div>
      <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-30 grid auto-cols-fr grid-flow-col border-t border-border bg-card pb-[env(safe-area-inset-bottom)] @3xl/shell:hidden">
        {items.map((item) => link(item, 'flex min-w-0 flex-col items-center gap-0.5 px-1 py-2 text-[11px]'))}
      </nav>
    </div>
  )
}
