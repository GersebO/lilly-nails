import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { Button } from './button'
import componentSource from './button.tsx?raw'

const meta = {
  title: 'Atoms/Button',
  component: Button,
  parameters: { componentSource },
  args: { children: 'Pedir mi Cita', onClick: fn() },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Pedir mi Cita' }))
    await expect(args.onClick).toHaveBeenCalled()
  },
}
