import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { Badge } from './badge'
import componentSource from './badge.tsx?raw'

const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  parameters: { componentSource },
  args: { children: 'Más pedido' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Más pedido')).toBeVisible()
  },
}
