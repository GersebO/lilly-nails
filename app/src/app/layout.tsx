import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'lilly.nails.05 | Uñas & Manicura en San Joaquín',
  description:
    'Emprendimiento de manicura de Ayline en San Joaquín, Santiago. Esmaltado permanente, softgel, polygel, manicura rusa y nail art con cita previa.',
  openGraph: {
    title: 'lilly.nails.05 | Uñas & Manicura en San Joaquín',
    description:
      'Uñas hermosas con amor y dedicación en San Joaquín. Agenda tu cita con Ayline.',
    locale: 'es_CL',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased selection:bg-rose-soft selection:text-primary">
        {children}
      </body>
    </html>
  )
}
