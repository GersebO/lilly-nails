import type { NextFunction, Request, Response } from "express";
import * as ServiceService from "../services/service";
import { sendResponse } from "../utils/sendResponse";

export async function getPublic(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await ServiceService.getPublic());
  } catch (err) {
    next(err);
  }
}
