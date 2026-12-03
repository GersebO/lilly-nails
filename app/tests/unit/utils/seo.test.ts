import { describe, expect, it } from 'vitest'
import { buildMetadata } from '@/utils/seo'

describe('metadatos', () => {
  it('incluye título, descripción y Open Graph', () => {
    const meta = buildMetadata('https://lilly.example', true)
    expect(meta.title).toBe('lilly.nails.05 | Uñas & Manicura en San Joaquín')
    expect(meta.description).toContain('San Joaquín')
    expect(meta.openGraph?.title).toBe(meta.title)
  })

  it('no indexa mientras sea prueba', () => {
    expect(buildMetadata('https://lilly.example', false).robots).toEqual({ index: false, follow: false })
  })
})
