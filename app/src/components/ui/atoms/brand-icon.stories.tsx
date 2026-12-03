import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { BrandIcon } from './brand-icon'
import componentSource from './brand-icon.tsx?raw'

const meta = {
  title: 'Atoms/BrandIcon',
  component: BrandIcon,
  parameters: { componentSource },
  args: { name: 'whatsapp' },
} satisfies Meta<typeof BrandIcon>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  },
}
