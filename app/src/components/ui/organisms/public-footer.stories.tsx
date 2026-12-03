import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { PublicFooter } from './public-footer'
import componentSource from './public-footer.tsx?raw'

const meta = {
  title: 'Organisms/PublicFooter',
  component: PublicFooter,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { name: 'lilly.nails.05', motto: 'Emprendimiento guiado por Dios', year: '2026', instagramUrl: 'https://instagram.com/lilly.nails.05', onBook: fn() },
} satisfies Meta<typeof PublicFooter>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Agendar por WhatsApp' }))
    await expect(args.onBook).toHaveBeenCalled()
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
