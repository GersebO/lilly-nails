import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { Input } from './input'
import componentSource from './input.tsx?raw'

const meta = {
  title: 'Atoms/Input',
  component: Input,
  parameters: { componentSource },
  args: { 'aria-label': 'Tu nombre', onChange: fn() },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText('Tu nombre'), 'Ana')
    await expect(args.onChange).toHaveBeenCalled()
  },
}
