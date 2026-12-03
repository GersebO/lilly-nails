import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { GalleryTile } from './gallery-tile'
import { galleryFixture } from '@/components/ui/fixtures/landing'
import componentSource from './gallery-tile.tsx?raw'

const meta = {
  title: 'Molecules/GalleryTile',
  component: GalleryTile,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { ...galleryFixture, onOpen: fn() },
} satisfies Meta<typeof GalleryTile>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ver detalle de French Floral' }))
    await expect(args.onOpen).toHaveBeenCalled()
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
