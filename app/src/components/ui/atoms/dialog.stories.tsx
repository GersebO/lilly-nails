import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { Button } from './button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './dialog'
import componentSource from './dialog.tsx?raw'

const meta = {
  title: 'Atoms/Dialog',
  component: Dialog,
  parameters: { componentSource },
  render: () => (
    <Dialog>
      <DialogTrigger asChild><Button>Abrir</Button></DialogTrigger>
      <DialogContent><DialogTitle>Agendar</DialogTitle><DialogDescription>Elige tu hora.</DialogDescription></DialogContent>
    </Dialog>
  ),
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

/** Abre y se cierra con Escape. */
export const Playground: Story = {
  args: {},
  play: async ({ canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    await userEvent.click(canvas.getByRole('button', { name: 'Abrir' }))
    await expect(await page.findByRole('dialog')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect(page.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Abrir' })).toHaveFocus())
  },
}
