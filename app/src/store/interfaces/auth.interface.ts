// Sincronizar con: api/src/interfaces/auth.ts y api/src/schemas/auth.ts
import type { UserRole } from './response.interface'

export interface ILoginPayload {
  email: string
  password: string
}

export interface ITokenPayload {
  sub: string
  email: string
  role: UserRole
}

export interface IAuthUser {
  id: string
  email: string
  role: UserRole
}
