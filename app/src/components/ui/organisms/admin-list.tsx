import { Badge } from '@/components/ui/atoms/badge'
import { Button } from '@/components/ui/atoms/button'
import { Spinner } from '@/components/ui/atoms/spinner'

export interface AdminListItem {
  id: string
  title: string
  detail: string
  meta?: string
  badge?: { label: string; variant: 'default' | 'soft' | 'success' | 'warning' }
  /** Miniatura o, sin foto, un emoji. */
  thumb?: { imageUrl?: string; emoji: string }
}

export interface AdminListProps {
  /** Título de la pantalla. */
  title: string
  /** Elementos; null mientras cargan. */
  items: AdminListItem[] | null
  /** Texto cuando no hay elementos. */
  emptyMessage: string
  /** Error al cargar. */
  errorMessage?: string
  /** Filtros disponibles. */
  filters?: { value: string; label: string }[]
  /** Filtro activo. */
  activeFilter?: string
  /** Texto del botón para crear. */
  createLabel?: string
  /** Cambio de filtro. */
  onFilter?: (value: string) => void
  /** Crear. */
  onCreate?: () => void
  /** Abrir un elemento. */
  onSelect: (id: string) => void
  /** Volver a cargar. */
  onRetry?: () => void
}

export function AdminList({ title, items, emptyMessage, errorMessage, filters, activeFilter, createLabel, onFilter, onCreate, onSelect, onRetry }: AdminListProps) {
  return (
    <section data-slot="admin-list" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-foreground">{title}</h1>
        {createLabel && <Button size="sm" onClick={onCreate}>{createLabel}</Button>}
      </div>
      {filters && (
        <div role="group" aria-label="Filtrar" className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Button key={filter.value} size="sm" variant={filter.value === activeFilter ? 'default' : 'outline'} aria-pressed={filter.value === activeFilter} onClick={() => onFilter?.(filter.value)}>{filter.label}</Button>
          ))}
        </div>
      )}
      {errorMessage ? (
        <div className="space-y-3 rounded-2xl bg-warning-soft p-4">
          <p role="alert" className="text-sm text-warning">{errorMessage}</p>
          <Button size="sm" variant="outline" onClick={onRetry}>Reintentar</Button>
        </div>
      ) : items === null ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => onSelect(item.id)} className="flex w-full gap-3 rounded-2xl border border-border bg-card p-4 text-left outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/40">
                {item.thumb && (
                  <span aria-hidden className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted bg-cover bg-center text-2xl" style={item.thumb.imageUrl ? { backgroundImage: `url("${item.thumb.imageUrl}")` } : undefined}>{!item.thumb.imageUrl && item.thumb.emoji}</span>
                )}
                <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0 font-semibold break-words text-foreground">{item.title}</span>
                  {item.badge && <Badge variant={item.badge.variant} className="shrink-0">{item.badge.label}</Badge>}
                </span>
                <span className="mt-1 block text-sm break-words text-muted-foreground">{item.detail}</span>
                {item.meta && <span className="mt-1 block text-xs text-muted-foreground">{item.meta}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
