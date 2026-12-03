'use client'

import { useState } from 'react'
import { FieldsForm, type FieldValues } from '@/components/ui/organisms/fields-form'
import { useAdminSetting } from '@/store/hooks/useAdminSetting.hook'
import type { IPublicSettings, ISettingUpsertPayload } from '@/store/interfaces/setting.interface'
import type { ISettingSection } from '@/utils/settingForms'

interface SettingEditorProps {
  section: ISettingSection
  values: Partial<IPublicSettings>
  onSaved: () => void
}

export function SettingEditor({ section, values, onSaved }: SettingEditorProps) {
  const { isLoading, errorMessage, fieldErrors, settingSave } = useAdminSetting()
  const [form, setForm] = useState<FieldValues>(() => section.toForm(values))
  const [failedKey, setFailedKey] = useState('')

  const handleSubmit = async () => {
    const payloads: ISettingUpsertPayload[] = section.toPayloads(form)
    for (const payload of payloads) {
      setFailedKey(payload.key)
      if (!(await settingSave([payload]))) return
    }
    onSaved()
  }

  // Con varias claves por sección, el error "value" pertenece a la que falló
  const errors = Object.fromEntries(
    Object.entries(fieldErrors).map(([field, message]) => [field === 'value' ? failedKey : section.errorField(field), message]),
  )

  return (
    <FieldsForm
      idPrefix={`setting-${section.id}`}
      fields={section.fields}
      values={form}
      errors={errors}
      errorMessage={errorMessage}
      isSaving={isLoading}
      onChange={(name, value) => setForm((current) => ({ ...current, [name]: value }))}
      onSubmit={() => void handleSubmit()}
    />
  )
}
