import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { GallerySection } from './gallery-section'
import { galleryFixture } from '@/components/ui/fixtures/landing'
import componentSource from './gallery-section.tsx?raw'

const meta = {
  title: 'Organisms/GallerySection',
  component: GallerySection,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { works: [{ key: 'a', description: 'Softgel almendrado.', ...galleryFixture }], instagramUrl: 'https://instagram.com/lilly.nails.05', handle: '@lilly.nails.05', onRequestStyle: fn() },
} satisfies Meta<typeof GallerySection>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    await userEvent.click(canvas.getByRole('button', { name: 'Ver detalle de French Floral' }))
    await userEvent.click(await page.findByRole('button', { name: 'Pedir este estilo' }))
    await expect(args.onRequestStyle).toHaveBeenCalledWith('French Floral')
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
