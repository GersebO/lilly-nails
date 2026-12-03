import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-medium transition outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-glow hover:bg-rose-text',
        outline: 'border border-border bg-card text-foreground hover:bg-muted',
        soft: 'bg-muted text-rose-text hover:bg-primary hover:text-primary-foreground',
        ghost: 'text-foreground hover:bg-muted',
        whatsapp: 'bg-whatsapp text-whatsapp-foreground shadow-md hover:bg-whatsapp-hover',
      },
      size: {
        default: 'min-h-10 px-5 py-2 text-sm',
        sm: 'min-h-9 px-4 py-1.5 text-xs',
        lg: 'min-h-12 px-7 py-3 text-base',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Renderiza el hijo (por ejemplo un enlace) con el estilo del botón. */
    asChild?: boolean
  }

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { buttonVariants }
