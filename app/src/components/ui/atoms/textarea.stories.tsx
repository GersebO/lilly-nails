import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent } from 'storybook/test'
import { Textarea } from './textarea'
import componentSource from './textarea.tsx?raw'

const meta = {
  title: 'Atoms/Textarea',
  component: Textarea,
  parameters: { componentSource },
  args: { 'aria-label': 'Nota', rows: 3 },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

/** Texto de varias líneas. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText('Nota'), 'Hola')
    await expect(canvas.getByLabelText('Nota')).toHaveValue('Hola')
  },
}
