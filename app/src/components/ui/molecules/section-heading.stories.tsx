import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { SectionHeading } from './section-heading'
import componentSource from './section-heading.tsx?raw'

const meta = {
  title: 'Molecules/SectionHeading',
  component: SectionHeading,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { eyebrow: 'Nuestros Servicios', title: 'Lo que tus manos necesitan' },
} satisfies Meta<typeof SectionHeading>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Lo que tus manos necesitan')).toBeVisible()
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
