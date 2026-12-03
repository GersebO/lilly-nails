import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { PublicNavbar } from './public-navbar'
import componentSource from './public-navbar.tsx?raw'

const meta = {
  title: 'Organisms/PublicNavbar',
  component: PublicNavbar,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { brand: 'lilly.nails.05', links: [{ href: '#inicio', label: 'Inicio' }, { href: '#servicios', label: 'Servicios' }], instagramUrl: 'https://instagram.com/lilly.nails.05', onBook: fn() },
} satisfies Meta<typeof PublicNavbar>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menú' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Agendar Cita' }))
    await expect(args.onBook).toHaveBeenCalled()
  },
}
