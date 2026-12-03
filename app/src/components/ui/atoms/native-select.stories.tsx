import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { NativeSelect } from './native-select'
import componentSource from './native-select.tsx?raw'

const meta = {
  title: 'Atoms/NativeSelect',
  component: NativeSelect,
  parameters: { componentSource },
  args: { 'aria-label': 'Servicio', onChange: fn(), children: [<option key="a" value="a">Softgel</option>, <option key="b" value="b">Retiro</option>] },
} satisfies Meta<typeof NativeSelect>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.selectOptions(canvas.getByLabelText('Servicio'), 'b')
    await expect(args.onChange).toHaveBeenCalled()
  },
}
