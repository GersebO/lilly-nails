'use client'

import * as React from 'react'
import { Button } from '@/components/ui/atoms/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/atoms/dialog'

export interface EditorDialogProps {
  /** Visible o no. */
  open: boolean
  /** Título. */
  title: string
  /** Resumen de lo que se edita. */
  description: string
  /** Si se puede borrar, texto del botón. */
  removeLabel?: string
  /** Cerrar. */
  onClose: () => void
  /** Borrar, ya confirmado. */
  onRemove?: () => void
  /** Formulario. */
  children: React.ReactNode
}

/** Ventana de edición. Borrar pide una segunda confirmación. */
export function EditorDialog({ open, title, description, removeLabel, onClose, onRemove, children }: EditorDialogProps) {
  const [confirming, setConfirming] = React.useState(false)
  const close = () => { setConfirming(false); onClose() }
  // Si la ventana se cerró desde fuera (por ejemplo al guardar), la pregunta no queda abierta
  if (!open && confirming) setConfirming(false)

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent>
        <div className="mb-4 pr-8">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="break-words">{description}</DialogDescription>
        </div>
        {children}
        {removeLabel && (confirming ? (
          <div className="mt-4 space-y-2 rounded-2xl bg-warning-soft p-3">
            <p className="text-sm text-warning">¿Seguro? Esto no se puede deshacer desde el panel.</p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => { setConfirming(false); onRemove?.() }}>Sí, borrar</Button>
              <Button size="sm" variant="outline" onClick={() => setConfirming(false)}>Cancelar</Button>
            </div>
          </div>
        ) : (
          <Button variant="ghost" size="sm" className="mt-3 w-full" onClick={() => setConfirming(true)}>{removeLabel}</Button>
        ))}
      </DialogContent>
    </Dialog>
  )
}
