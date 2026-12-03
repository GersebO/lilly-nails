// Claves exactas del jsonb de las funciones de usuario (migración 001)
import type { UserRole } from "../response";

export interface UserPublic {
  id: string;
  email: string;
  role: UserRole;
}

export interface UserWithPassword extends UserPublic {
  passwordHash: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface User extends UserPublic {
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface StoredRefreshToken {
  id: string;
  userId: string;
  expiresAt: string;
  revokedAt: string | null;
}
