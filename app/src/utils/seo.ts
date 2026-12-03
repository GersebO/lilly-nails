import type { Metadata } from 'next'

const TITLE = 'lilly.nails.05 | Uñas & Manicura en San Joaquín'
const DESCRIPTION =
  'Emprendimiento de manicura de Ayline en San Joaquín, Santiago. Esmaltado permanente, softgel, polygel, manicura rusa y nail art con cita previa.'

export function buildMetadata(siteUrl: string, allowIndexing: boolean): Metadata {
  return {
    metadataBase: new URL(siteUrl),
    title: TITLE,
    description: DESCRIPTION,
    openGraph: { title: TITLE, description: DESCRIPTION, url: '/', siteName: 'lilly.nails.05', locale: 'es_CL', type: 'website' },
    robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
  }
}
