import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { ContactSection } from './contact-section'
import componentSource from './contact-section.tsx?raw'

const meta = {
  title: 'Organisms/ContactSection',
  component: ContactSection,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { location: 'San Joaquín', instagramUrl: 'https://instagram.com/lilly.nails.05', handle: '@lilly.nails.05', children: 'Formulario' },
} satisfies Meta<typeof ContactSection>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '@lilly.nails.05' })).toHaveAttribute('href', 'https://instagram.com/lilly.nails.05')
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
