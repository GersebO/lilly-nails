'use client'

import * as React from 'react'

export interface PhotoPickerProps {
  /** id del campo. */
  id: string
  /** Texto del botón. */
  label: string
  /** Tipos de archivo admitidos. */
  accept: string
  /** Vista previa o foto actual. */
  imageUrl?: string
  /** Nombre del archivo elegido. */
  fileName?: string
  /** Error del archivo. */
  error?: string
  /** Elección de un archivo. */
  onPick: (file: File | null) => void
}

/** Abre la cámara o las fotos del teléfono. */
export function PhotoPicker({ id, label, accept, imageUrl, fileName, error, onPick }: PhotoPickerProps) {
  // Fuera de Safari, el navegador no puede mostrar un HEIC antes de subirlo
  const [broken, setBroken] = React.useState<string>()
  const visible = imageUrl && broken !== imageUrl

  return (
    <div data-slot="photo-picker" className="space-y-2">
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-muted">
        {visible ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="Vista previa" className="size-full object-contain" onError={() => setBroken(imageUrl)} />
        ) : (
          <span className="px-3 text-center text-sm break-all text-muted-foreground">{fileName ?? 'Sin foto'}</span>
        )}
      </div>
      <input
        id={id}
        type="file"
        accept={accept}
        aria-invalid={Boolean(error)}
        className="peer sr-only"
        onChange={(event) => { onPick(event.target.files?.[0] ?? null); event.target.value = '' }}
      />
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-primary px-4 text-sm font-semibold text-primary peer-focus-visible:ring-3 peer-focus-visible:ring-ring/60">{label}</label>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
