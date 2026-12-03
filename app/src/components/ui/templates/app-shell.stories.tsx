import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { adminBrand, adminItems } from '@/components/ui/fixtures/admin'
import { AppShell } from './app-shell'
import componentSource from './app-shell.tsx?raw'

const meta = {
  title: 'Templates/AppShell',
  component: AppShell,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { brand: adminBrand, items: adminItems, activeId: 'bookings', onLogout: fn(), children: 'Contenido' },
} satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj<typeof meta>

/** Vista de celular: barra inferior. */
export const Playground: Story = {
  decorators: [(Story) => <div style={{ width: 390 }}><Story /></div>],
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Solicitudes' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(canvas.getByRole('button', { name: 'Cerrar sesión' }))
    await expect(args.onLogout).toHaveBeenCalled()
  },
}
