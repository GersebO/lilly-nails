// src/utils/config.ts
//
// IMPORTANTE: Next.js solo reemplaza accesos literales a process.env.NEXT_PUBLIC_*.
function requireValue(key: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Variable de entorno requerida no encontrada: ${key}`)
  }
  return value
}

const apiUrl = requireValue('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL)

export const config = {
  apiUrl,
  /** Origen de la API, donde cuelgan los archivos subidos. */
  assetsUrl: new URL(apiUrl).origin,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3030',
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true',
  /** Número usado si la API no responde. */
  whatsappFallback: process.env.NEXT_PUBLIC_WHATSAPP_FALLBACK || '56900000000',
} as const
