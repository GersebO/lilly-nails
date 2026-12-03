import type { NextFunction, Request, Response } from "express";
import * as SettingService from "../services/setting";
import { sendResponse } from "../utils/sendResponse";

export async function getPublic(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await SettingService.getPublic());
  } catch (err) {
    next(err);
  }
}
