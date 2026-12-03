// src/utils/config.ts
//
// IMPORTANTE: Next.js solo reemplaza accesos literales a process.env.NEXT_PUBLIC_*.
function requireValue(key: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Variable de entorno requerida no encontrada: ${key}`)
  }
  return value
}

export const config = {
  apiUrl: requireValue('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL),
} as const
