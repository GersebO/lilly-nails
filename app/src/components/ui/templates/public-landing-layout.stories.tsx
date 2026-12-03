import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { PublicLandingLayout } from './public-landing-layout'
import componentSource from './public-landing-layout.tsx?raw'

const meta = {
  title: 'Templates/PublicLandingLayout',
  component: PublicLandingLayout,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { brand: { name: 'lilly.nails.05', subtitle: 'Manicura' }, navbar: (brand) => <div>{brand}</div>, children: 'Secciones', footer: <footer>Pie</footer> },
} satisfies Meta<typeof PublicLandingLayout>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('main')).toBeVisible()
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
