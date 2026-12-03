'use client'

import { useEffect, useState } from 'react'
import { AdminList } from '@/components/ui/organisms/admin-list'
import { EditorDialog } from '@/components/ui/organisms/editor-dialog'
import { useAdminBooking } from '@/store/hooks/useAdminBooking.hook'
import type { BookingStatus, IBookingRequest } from '@/store/interfaces/bookingRequest.interface'
import { STATUS_LABELS, formatDateTime } from '@/utils/adminForms'
import { BookingEditor } from './BookingEditor'

const FILTERS = [
  { value: 'todas', label: 'Todas' },
  { value: 'nueva', label: 'Nuevas' },
  { value: 'confirmada', label: 'Confirmadas' },
  { value: 'realizada', label: 'Realizadas' },
  { value: 'cancelada', label: 'Canceladas' },
]

const BADGES = { nueva: 'default', confirmada: 'success', realizada: 'soft', cancelada: 'warning' } as const satisfies Record<BookingStatus, string>

const detail = (b: IBookingRequest) =>
  [b.serviceName, b.styleRef && `estilo: ${b.styleRef}`, b.preferredTime && `prefiere: ${b.preferredTime}`].filter(Boolean).join(' · ')

export function BookingList() {
  const { bookingList, hasError, errorMessage, bookingGetAll, bookingRemove, bookingClearError } = useAdminBooking()
  const [filter, setFilter] = useState('todas')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    void bookingGetAll()
  }, [bookingGetAll])

  const selected = bookingList?.find((b) => b.id === selectedId) ?? null
  const visible = bookingList?.filter((b) => filter === 'todas' || b.status === filter) ?? null
  const select = (id: string | null) => { bookingClearError(); setSelectedId(id) }

  return (
    <>
      <AdminList
        title="Solicitudes"
        items={visible?.map((b) => ({
          id: b.id,
          title: b.clientName,
          detail: detail(b),
          meta: `Pidió el ${formatDateTime(b.createdAt)}${b.confirmedAt ? ` · Hora: ${formatDateTime(b.confirmedAt)}` : ''}`,
          badge: { label: STATUS_LABELS[b.status], variant: BADGES[b.status] },
        })) ?? null}
        emptyMessage={filter === 'todas' ? 'Aún no hay solicitudes' : 'No hay solicitudes en este estado'}
        errorMessage={hasError && !selected ? errorMessage : undefined}
        filters={FILTERS}
        activeFilter={filter}
        onFilter={setFilter}
        onSelect={select}
        onRetry={() => void bookingGetAll()}
      />
      <EditorDialog
        open={selected !== null}
        title={selected?.clientName ?? ''}
        description={selected ? detail(selected) : ''}
        removeLabel="Borrar solicitud"
        onClose={() => select(null)}
        onRemove={() => void bookingRemove(selected!.id).then((done) => done && select(null))}
      >
        {selected && <BookingEditor key={selected.id} booking={selected} onSaved={() => select(null)} />}
      </EditorDialog>
    </>
  )
}
