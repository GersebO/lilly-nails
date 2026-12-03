import './globals.css'
import { config } from '@/utils/config'
import { buildMetadata } from '@/utils/seo'

export const metadata = buildMetadata(config.siteUrl, config.allowIndexing)

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CL" data-scroll-behavior="smooth">
      <body className="min-h-screen antialiased selection:bg-rose-soft selection:text-primary">{children}</body>
    </html>
  )
}
