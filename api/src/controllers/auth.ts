import { CookieOptions, NextFunction, Request, Response } from "express";
import * as AuthService from "../services/auth";
import config from "../utils/config";
import { getTokenExpiration } from "../utils/jwt";
import { sendResponse } from "../utils/sendResponse";

const COOKIE = "refreshToken";

/** La cookie solo viaja a la renovación de sesión y JavaScript no puede leerla. */
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: !config.isDev,
  sameSite: "strict",
  path: `/api/${config.apiVersion}/auth/refresh`,
};

function setRefreshCookie(res: Response, token: string): void {
  res.cookie(COOKIE, token, { ...cookieOptions, expires: getTokenExpiration(token) });
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const tokens = await AuthService.login(req.body.email, req.body.password);
    setRefreshCookie(res, tokens.refreshToken);
    sendResponse(req, res, { accessToken: tokens.accessToken });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const current = req.cookies?.[COOKIE];
    if (typeof current !== "string" || !current) {
      res.status(401).json({ success: false, data: null, error: "No hay una sesión abierta" });
      return;
    }
    const tokens = await AuthService.refresh(current);
    setRefreshCookie(res, tokens.refreshToken);
    sendResponse(req, res, { accessToken: tokens.accessToken });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await AuthService.logout(req.user!);
    res.clearCookie(COOKIE, cookieOptions);
    sendResponse(req, res, { message: "Sesión cerrada" });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await AuthService.me(req.user!.sub));
  } catch (err) {
    next(err);
  }
}
