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

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await ServiceService.getAll());
  } catch (err) {
    next(err);
  }
}

export async function upsert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await ServiceService.upsert(req.body), req.body.id ? 200 : 201);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await ServiceService.remove(req.params.id as string));
  } catch (err) {
    next(err);
  }
}
