import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { adminListItems } from '@/components/ui/fixtures/admin'
import { AdminList } from './admin-list'
import componentSource from './admin-list.tsx?raw'

const meta = {
  title: 'Organisms/AdminList',
  component: AdminList,
  parameters: { componentSource },
  args: {
    title: 'Solicitudes', items: adminListItems, emptyMessage: 'Aún no hay solicitudes',
    filters: [{ value: 'todas', label: 'Todas' }, { value: 'nueva', label: 'Nuevas' }], activeFilter: 'todas',
    onFilter: fn(), onSelect: fn(), onRetry: fn(),
  },
} satisfies Meta<typeof AdminList>

export default meta
type Story = StoryObj<typeof meta>

/** Lista con filtros. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Nuevas' }))
    await expect(args.onFilter).toHaveBeenCalledWith('nueva')
    await userEvent.click(canvas.getByRole('button', { name: /Camila/ }))
    await expect(args.onSelect).toHaveBeenCalledWith('1')
  },
}

/** Sin elementos. */
export const Empty: Story = {
  args: { items: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Aún no hay solicitudes')).toBeVisible()
  },
}

/** Falló la carga. */
export const Failed: Story = {
  args: { items: null, errorMessage: 'No se pudo conectar con el servidor' },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Reintentar' }))
    await expect(args.onRetry).toHaveBeenCalled()
  },
}

/** Con miniaturas. */
export const WithThumbs: Story = {
  args: { title: 'Galería', filters: undefined, items: [{ id: 'g', title: 'French Floral', detail: 'Margaritas', thumb: { emoji: '🌸' } }] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /French Floral/ })).toBeVisible()
  },
}
