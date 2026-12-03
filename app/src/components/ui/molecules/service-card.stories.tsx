import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { ServiceCard } from './service-card'
import { serviceFixture } from '@/components/ui/fixtures/landing'
import componentSource from './service-card.tsx?raw'

const meta = {
  title: 'Molecules/ServiceCard',
  component: ServiceCard,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { ...serviceFixture, onSelect: fn() },
} satisfies Meta<typeof ServiceCard>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Elegir servicio/ }))
    await expect(args.onSelect).toHaveBeenCalled()
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
