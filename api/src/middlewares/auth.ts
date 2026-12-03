// src/middlewares/auth.ts
import { NextFunction, Request, Response } from "express";
import type { JwtPayload } from "../interfaces/auth";
import type { UserRole } from "../interfaces/response";
import * as AuthService from "../services/auth";
import { verifyAccessToken } from "../utils/jwt";
import logger from "../utils/logger";

function reject(res: Response, status: 401 | 403, error: string): void {
  res.status(status).json({ success: false, data: null, error });
}

/** Valida el Bearer token y que no haya sido revocado al cerrar sesión. */
export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) {
    reject(res, 401, "Token de autenticación no proporcionado");
    return;
  }

  let payload: JwtPayload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    reject(res, 401, err instanceof Error && err.name === "TokenExpiredError" ? "Token expirado" : "Token inválido");
    return;
  }

  if (!payload.jti) {
    reject(res, 401, "Token inválido");
    return;
  }

  try {
    if (await AuthService.isTokenRevoked(payload.jti)) {
      reject(res, 401, "Token revocado");
      return;
    }
  } catch (err) {
    next(err);
    return;
  }

  req.user = payload;
  next();
}

/** Siempre después de authenticate. */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      reject(res, 401, "No autenticado");
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      logger.warn({ userId: req.user.sub, role: req.user.role }, "Acceso denegado por rol");
      reject(res, 403, "No tienes permisos para esta acción");
      return;
    }
    next();
  };
}
