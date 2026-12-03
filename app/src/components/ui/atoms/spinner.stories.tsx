import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { Spinner } from './spinner'
import componentSource from './spinner.tsx?raw'

const meta = {
  title: 'Atoms/Spinner',
  component: Spinner,
  parameters: { componentSource },
  args: { label: 'Cargando' },
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Cargando')
  },
}
