import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { BookingModal } from './booking-modal'
import componentSource from './booking-modal.tsx?raw'

const meta = {
  title: 'Organisms/BookingModal',
  component: BookingModal,
  parameters: { componentSource },
  args: { open: true, onOpenChange: fn(), children: 'Formulario' },
} satisfies Meta<typeof BookingModal>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args }) => {
    await userEvent.keyboard('{Escape}')
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
  },
}
