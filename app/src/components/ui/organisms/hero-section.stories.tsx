import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { HeroSection } from './hero-section'
import { heroContentFixture } from '@/components/ui/fixtures/landing'
import componentSource from './hero-section.tsx?raw'

const meta = {
  title: 'Organisms/HeroSection',
  component: HeroSection,
  parameters: { componentSource, layout: 'fullscreen' },
  args: { content: heroContentFixture, handle: '@lilly.nails.05', available: false, onBook: fn() },
} satisfies Meta<typeof HeroSection>

export default meta
type Story = StoryObj<typeof meta>

/** Variante principal. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText('Sin cupos')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Pedir mi Cita' }))
    await expect(args.onBook).toHaveBeenCalled()
  },
}

/** Vista de celular. */
export const Mobile: Story = {
  decorators: [(Story) => <div style={{ width: 360 }}><Story /></div>],
}
