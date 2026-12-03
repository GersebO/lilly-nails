import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, screen, userEvent } from 'storybook/test'
import { EditorDialog } from './editor-dialog'
import componentSource from './editor-dialog.tsx?raw'

const meta = {
  title: 'Organisms/EditorDialog',
  component: EditorDialog,
  parameters: { componentSource },
  args: { open: true, title: 'Solicitud', description: 'Camila · Softgel', removeLabel: 'Borrar solicitud', onClose: fn(), onRemove: fn(), children: 'Formulario' },
} satisfies Meta<typeof EditorDialog>

export default meta
type Story = StoryObj<typeof meta>

/** Borrar exige confirmar. */
export const Playground: Story = {
  play: async ({ args }) => {
    await userEvent.click(await screen.findByRole('button', { name: 'Borrar solicitud' }))
    await expect(args.onRemove).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Sí, borrar' }))
    await expect(args.onRemove).toHaveBeenCalled()
  },
}
