import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { Label } from './label'
import componentSource from './label.tsx?raw'

const meta = {
  title: 'Atoms/Label',
  component: Label,
  parameters: { componentSource },
  args: { children: 'Tu nombre' },
} satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Tu nombre')).toBeVisible()
  },
}
