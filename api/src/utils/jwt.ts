// src/utils/jwt.ts
import crypto from "crypto";
import jwt, { SignOptions } from "jsonwebtoken";
import config from "./config";
import type { JwtPayload, TokenPair } from "../interfaces/auth";

const { jwt: jwtConfig } = config;

/** Par de tokens. Cada uno lleva un `jti` único para poder revocarlo. */
export function generateTokenPair(
  payload: Omit<JwtPayload, "iat" | "exp" | "iss" | "jti">,
): TokenPair {
  const sign = (body: object, secret: string, expiresIn: string) =>
    jwt.sign({ ...body, jti: crypto.randomUUID() }, secret, {
      expiresIn: expiresIn as SignOptions["expiresIn"],
      issuer: jwtConfig.issuer,
      algorithm: "HS256",
    });

  return {
    accessToken: sign(payload, jwtConfig.accessSecret, jwtConfig.accessExpiration),
    refreshToken: sign({ sub: payload.sub }, jwtConfig.refreshSecret, jwtConfig.refreshExpiration),
  };
}

/** SHA-256 del refresh token: es lo único que se guarda en la base. */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/** Expiración real (claim `exp`), para la base y la cookie. */
export function getTokenExpiration(token: string): Date {
  const decoded = jwt.decode(token) as JwtPayload | null;
  if (!decoded?.exp) throw new Error("El token no tiene claim exp");
  return new Date(decoded.exp * 1000);
}

function verify(token: string, secret: string): JwtPayload {
  // Fijar el algoritmo evita el ataque "alg: none"
  return jwt.verify(token, secret, { issuer: jwtConfig.issuer, algorithms: ["HS256"] }) as JwtPayload;
}

export const verifyAccessToken = (token: string) => verify(token, jwtConfig.accessSecret);
export const verifyRefreshToken = (token: string) => verify(token, jwtConfig.refreshSecret);
