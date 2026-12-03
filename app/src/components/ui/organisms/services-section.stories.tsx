import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { ServicesSection } from './services-section'
import { serviceFixture } from '@/components/ui/fixtures/landing'
import componentSource from './services-section.tsx?raw'

const meta = {
  title: 'Organisms/ServicesSection',
  component: ServicesSection,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { services: [{ key: 'a', ...serviceFixture }], onSelect: fn() },
} satisfies Meta<typeof ServicesSection>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Elegir servicio/ }))
    await expect(args.onSelect).toHaveBeenCalledWith('a')
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
