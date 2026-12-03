import bcrypt from "bcryptjs";
import * as UserModel from "../models/user";
import type { JwtPayload, TokenPair } from "../interfaces/auth";
import type { StoredRefreshToken, UserPublic, UserWithPassword } from "../interfaces/models/user";
import { ConflictError, NotFoundError, UnauthorizedError } from "../utils/errors";
import { generateTokenPair, getTokenExpiration, hashToken, verifyRefreshToken } from "../utils/jwt";
import logger from "../utils/logger";

export const SALT_ROUNDS = 12;
const BAD_CREDENTIALS = "Correo o contraseña incorrectos";
const BAD_SESSION = "La sesión no es válida. Vuelve a entrar.";

/** En auth, "no encontrado" y "conflicto" nunca salen como 404/409: revelarían datos. */
function toUnauthorized(err: unknown, message: string): never {
  if (err instanceof NotFoundError || err instanceof ConflictError) {
    throw new UnauthorizedError(message);
  }
  throw err;
}

async function issueTokens({ id, email, role }: UserPublic): Promise<TokenPair> {
  const tokens = generateTokenPair({ sub: id, email, role });
  await UserModel.insertRefreshToken(id, hashToken(tokens.refreshToken), getTokenExpiration(tokens.refreshToken));
  return tokens;
}

export async function login(email: string, password: string): Promise<TokenPair> {
  let user: UserWithPassword;
  try {
    user = await UserModel.getByEmail(email);
  } catch (err) {
    // Un correo inexistente debe tardar lo mismo que una contraseña incorrecta
    if (err instanceof NotFoundError) await bcrypt.hash(password, SALT_ROUNDS);
    return toUnauthorized(err, BAD_CREDENTIALS);
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid || !user.isActive) throw new UnauthorizedError(BAD_CREDENTIALS);

  return issueTokens(user);
}

/** Rota el refresh token. Reusar uno ya rotado cierra todas las sesiones. */
export async function refresh(currentToken: string): Promise<TokenPair> {
  let decoded: JwtPayload;
  try {
    decoded = verifyRefreshToken(currentToken);
  } catch {
    throw new UnauthorizedError(BAD_SESSION);
  }

  let stored: StoredRefreshToken;
  try {
    stored = await UserModel.getRefreshTokenByHash(hashToken(currentToken));
  } catch (err) {
    return toUnauthorized(err, BAD_SESSION);
  }

  if (stored.userId !== decoded.sub) throw new UnauthorizedError(BAD_SESSION);

  if (stored.revokedAt) {
    logger.error({ userId: decoded.sub }, "Reuso de un refresh token revocado: se cierran las sesiones");
    await UserModel.revokeAllRefreshTokens(decoded.sub);
    throw new UnauthorizedError(BAD_SESSION);
  }

  try {
    await UserModel.revokeRefreshToken(stored.id);
    return await issueTokens(await UserModel.getActiveById(decoded.sub));
  } catch (err) {
    return toUnauthorized(err, BAD_SESSION);
  }
}

export async function logout(user: JwtPayload): Promise<void> {
  if (user.jti && user.exp) {
    await UserModel.blacklistToken(user.jti, user.sub, new Date(user.exp * 1000));
  }
  await UserModel.revokeAllRefreshTokens(user.sub);
}

export function isTokenRevoked(jti: string): Promise<boolean> {
  return UserModel.isTokenBlacklisted(jti);
}

export async function me(userId: string): Promise<UserPublic> {
  try {
    return await UserModel.getActiveById(userId);
  } catch (err) {
    return toUnauthorized(err, BAD_SESSION);
  }
}

export async function cleanupExpiredTokens(): Promise<void> {
  const removed = await UserModel.cleanupTokens();
  logger.info(removed, "Limpieza de tokens vencidos");
}
