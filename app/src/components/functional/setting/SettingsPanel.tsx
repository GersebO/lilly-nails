'use client'

import { useEffect, useState } from 'react'
import { AdminList } from '@/components/ui/organisms/admin-list'
import { EditorDialog } from '@/components/ui/organisms/editor-dialog'
import { useAdminSetting } from '@/store/hooks/useAdminSetting.hook'
import { SAMPLE_PHONE, SETTING_SECTIONS } from '@/utils/settingForms'
import { SettingEditor } from './SettingEditor'

export function SettingsPanel() {
  const { values, hasError, errorMessage, settingGetAll, settingClearError } = useAdminSetting()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [saved, setSaved] = useState('')

  useEffect(() => {
    void settingGetAll()
  }, [settingGetAll])

  const selected = SETTING_SECTIONS.find((s) => s.id === selectedId) ?? null
  const isSample = values?.whatsappPhone === SAMPLE_PHONE
  const select = (id: string | null) => { settingClearError(); setSelectedId(id) }

  const summary: Record<string, string> = values
    ? {
        contact: `WhatsApp +${values.whatsappPhone ?? ''} · @${values.instagramUser ?? ''} · ${values.availability === 'full' ? 'Sin cupos' : 'Disponible'}`,
        hero: `${values.hero?.title ?? ''} ${values.hero?.titleAccent ?? ''}`,
        about: values.about?.title ?? '',
      }
    : {}

  return (
    <div className="space-y-4">
      {isSample && <p role="alert" className="rounded-2xl bg-warning-soft p-4 text-sm text-warning">El número de WhatsApp todavía es el de ejemplo: cámbialo antes de compartir el sitio.</p>}
      {saved && <p role="status" className="rounded-2xl bg-success-soft p-4 text-sm text-foreground">{saved}</p>}
      <AdminList
        title="Mi negocio"
        items={values ? SETTING_SECTIONS.map((s) => ({ id: s.id, title: s.title, detail: summary[s.id] })) : null}
        emptyMessage=""
        errorMessage={hasError && !selected ? errorMessage : undefined}
        onSelect={(id) => { setSaved(''); select(id) }}
        onRetry={() => void settingGetAll()}
      />
      <EditorDialog open={selected !== null} title={selected?.title ?? ''} description="Se ve en el sitio al guardar" onClose={() => select(null)}>
        {selected && values && (
          <SettingEditor key={selected.id} section={selected} values={values} onSaved={() => { select(null); setSaved('Cambios guardados') }} />
        )}
      </EditorDialog>
    </div>
  )
}
