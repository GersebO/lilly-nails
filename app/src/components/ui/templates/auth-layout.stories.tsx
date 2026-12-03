import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { adminBrand } from '@/components/ui/fixtures/admin'
import { AuthLayout } from './auth-layout'
import componentSource from './auth-layout.tsx?raw'

const meta = {
  title: 'Templates/AuthLayout',
  component: AuthLayout,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { brand: adminBrand, title: 'Entrar al panel', children: 'Formulario' },
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Entrar al panel' })).toBeVisible()
  },
}
