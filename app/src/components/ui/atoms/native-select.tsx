import * as React from 'react'
import { cn } from '@/lib/utils'

/** Selector nativo: en celular abre la rueda del sistema. */
export function NativeSelect({ className, ...props }: React.ComponentProps<'select'>) {
  return <select data-slot="native-select" className={cn('w-full rounded-xl border border-input bg-card px-4 py-2.5 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-destructive', className)} {...props} />
}
