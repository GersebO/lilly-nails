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

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await SettingService.getAll());
  } catch (err) {
    next(err);
  }
}

export async function upsert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await SettingService.upsert(req.body));
  } catch (err) {
    next(err);
  }
}

export async function uploadProfilePhoto(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await SettingService.uploadProfilePhoto(req.file!.buffer));
  } catch (err) {
    next(err);
  }
}

export async function removeProfilePhoto(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await SettingService.removeProfilePhoto());
  } catch (err) {
    next(err);
  }
}
