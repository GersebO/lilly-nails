'use client'

import { useEffect, useState } from 'react'
import { AdminList } from '@/components/ui/organisms/admin-list'
import { EditorDialog } from '@/components/ui/organisms/editor-dialog'
import { useAdminService } from '@/store/hooks/useAdminService.hook'
import { priceLabels } from '@/utils/price'
import { ServiceEditor } from './ServiceEditor'

const NEW = 'nuevo'

export function ServiceList() {
  const { serviceList, hasError, errorMessage, serviceGetAll, serviceRemove, serviceClearError } = useAdminService()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    void serviceGetAll()
  }, [serviceGetAll])

  const selected = serviceList?.find((s) => s.id === selectedId) ?? null
  const isOpen = selectedId === NEW || selected !== null
  const select = (id: string | null) => { serviceClearError(); setSelectedId(id) }

  return (
    <>
      <AdminList
        title="Servicios"
        items={serviceList?.map((s) => {
          const { priceCaption, price } = priceLabels(s)
          return {
            id: s.id,
            title: s.name,
            detail: `${priceCaption}: ${price}`,
            meta: s.featured ? 'Marcado como "Más pedido"' : undefined,
            badge: s.active ? { label: 'Visible', variant: 'success' as const } : { label: 'Oculto', variant: 'warning' as const },
          }
        }) ?? null}
        emptyMessage="Aún no hay servicios"
        errorMessage={hasError && !isOpen ? errorMessage : undefined}
        createLabel="Nuevo servicio"
        onCreate={() => select(NEW)}
        onSelect={select}
        onRetry={() => void serviceGetAll()}
      />
      <EditorDialog
        open={isOpen}
        title={selected ? 'Editar servicio' : 'Nuevo servicio'}
        description={selected?.name ?? 'Aparecerá en el sitio'}
        removeLabel={selected ? 'Borrar servicio' : undefined}
        onClose={() => select(null)}
        onRemove={() => void serviceRemove(selected!.id).then((done) => done && select(null))}
      >
        {isOpen && (
          <ServiceEditor
            key={selectedId}
            service={selected}
            nextOrder={Math.max(0, ...(serviceList ?? []).map((s) => s.sortOrder)) + 1}
            onSaved={() => select(null)}
          />
        )}
      </EditorDialog>
    </>
  )
}
