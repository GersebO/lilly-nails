'use client'

import * as React from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/atoms/dialog'

export interface BookingModalProps {
  /** Visible o no. */
  open: boolean
  /** Cambio de visibilidad. */
  onOpenChange: (open: boolean) => void
  /** Formulario de cita. */
  children: React.ReactNode
}

export function BookingModal({ open, onOpenChange, children }: BookingModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="mb-5 text-center">
          <span aria-hidden className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-muted text-xl">💅</span>
          <DialogTitle>Agendar con Ayline</DialogTitle>
          <DialogDescription>¿Para cuándo te gustaría lucir tus uñas?</DialogDescription>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  )
}
