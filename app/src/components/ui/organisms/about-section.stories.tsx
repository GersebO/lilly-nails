import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { AboutSection } from './about-section'
import { aboutFixture } from '@/components/ui/fixtures/landing'
import componentSource from './about-section.tsx?raw'

const meta = {
  title: 'Organisms/AboutSection',
  component: AboutSection,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { content: aboutFixture, ownerName: 'Ayline', location: 'San Joaquín' },
} satisfies Meta<typeof AboutSection>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: aboutFixture.title })).toBeVisible()
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}

/** Con foto de perfil. */
export const WithPhoto: Story = {
  args: { photoUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACwAAAAAAQABAAACAkQBADs=' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: /Foto de/ })).toBeVisible()
  },
}
