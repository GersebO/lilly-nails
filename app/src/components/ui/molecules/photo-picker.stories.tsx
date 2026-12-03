import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { PhotoPicker } from './photo-picker'
import componentSource from './photo-picker.tsx?raw'

const meta = {
  title: 'Molecules/PhotoPicker',
  component: PhotoPicker,
  parameters: { componentSource },
  args: { id: 'foto', label: 'Elegir foto', accept: 'image/*', onPick: fn() },
} satisfies Meta<typeof PhotoPicker>

export default meta
type Story = StoryObj<typeof meta>

/** Elegir un archivo. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.upload(canvas.getByLabelText('Elegir foto'), new File(['x'], 'u.jpg', { type: 'image/jpeg' }))
    await expect(args.onPick).toHaveBeenCalled()
  },
}

/** Archivo rechazado, sin vista previa. */
export const WithError: Story = {
  args: { fileName: 'IMG_0001.HEIC', error: 'La foto supera los 10 MB' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('10 MB')
    await expect(canvas.getByText('IMG_0001.HEIC')).toBeVisible()
  },
}
