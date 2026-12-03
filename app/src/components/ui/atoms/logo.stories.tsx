import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { Logo } from './logo'
import componentSource from './logo.tsx?raw'

const meta = {
  title: 'Atoms/Logo',
  component: Logo,
  parameters: { componentSource },
  args: { name: 'lilly.nails.05', subtitle: 'San Joaquín • Manicura' },
} satisfies Meta<typeof Logo>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('lilly.nails.05')).toBeVisible()
  },
}
