import { dbQuery } from "../utils/database";
import * as queries from "../queries/user";
import type { UserRole } from "../interfaces/response";
import type { StoredRefreshToken, User, UserPublic, UserWithPassword } from "../interfaces/models/user";

/** AP404 si el email no existe. Única función que trae passwordHash. */
export function getByEmail(email: string): Promise<UserWithPassword> {
  return dbQuery<UserWithPassword>(queries.getByEmail, [email]);
}

/** AP404 si no existe, fue eliminado o está inactivo. */
export function getActiveById(id: string): Promise<UserPublic> {
  return dbQuery<UserPublic>(queries.getActiveById, [id]);
}

export function getAll(): Promise<User[]> {
  return dbQuery<User[]>(queries.getAll);
}

/** Cambiar la contraseña cierra todas las sesiones (lo hace la función de la base). */
export function upsert(
  id: string | null,
  email: string,
  role: UserRole,
  passwordHash: string | null,
  isActive: boolean | null,
): Promise<User> {
  return dbQuery<User>(queries.upsert, [id, email, role, passwordHash, isActive]);
}

export function insertRefreshToken(userId: string, tokenHash: string, expiresAt: Date): Promise<{ id: string }> {
  return dbQuery<{ id: string }>(queries.insertRefreshToken, [userId, tokenHash, expiresAt]);
}

/** Incluye revocados, para detectar reuso. */
export function getRefreshTokenByHash(tokenHash: string): Promise<StoredRefreshToken> {
  return dbQuery<StoredRefreshToken>(queries.getRefreshTokenByHash, [tokenHash]);
}

/** AP409 si ya estaba revocado. */
export function revokeRefreshToken(tokenId: string): Promise<{ id: string }> {
  return dbQuery<{ id: string }>(queries.revokeRefreshToken, [tokenId]);
}

export function revokeAllRefreshTokens(userId: string): Promise<{ revokedCount: number }> {
  return dbQuery<{ revokedCount: number }>(queries.revokeAllRefreshTokens, [userId]);
}

export function blacklistToken(jti: string, userId: string, expiresAt: Date): Promise<{ jti: string }> {
  return dbQuery<{ jti: string }>(queries.blacklistToken, [jti, userId, expiresAt]);
}

export async function isTokenBlacklisted(jti: string): Promise<boolean> {
  const result = await dbQuery<{ blacklisted: boolean }>(queries.isTokenBlacklisted, [jti]);
  return result.blacklisted;
}

export function cleanupTokens(): Promise<{ blacklist: number; refreshTokens: number }> {
  return dbQuery<{ blacklist: number; refreshTokens: number }>(queries.cleanupTokens);
}
