import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { BookingFormFields } from './booking-form-fields'
import componentSource from './booking-form-fields.tsx?raw'

const meta = {
  title: 'Molecules/BookingFormFields',
  component: BookingFormFields,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { idPrefix: 'demo', values: { clientName: '', serviceKey: '', preferredTime: '', website: '' }, options: [{ value: 'a', label: 'Softgel' }], styleRef: 'French Floral', onChange: fn(), onRemoveStyle: fn(), onSubmit: fn() },
} satisfies Meta<typeof BookingFormFields>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Quitar estilo' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Enviar por WhatsApp' }))
    await expect(args.onRemoveStyle).toHaveBeenCalled()
    await expect(args.onSubmit).toHaveBeenCalled()
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
