import type { NextFunction, Request, Response } from "express";
import * as GalleryItemService from "../services/galleryItem";
import { sendResponse } from "../utils/sendResponse";

export async function getPublic(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await GalleryItemService.getPublic());
  } catch (err) {
    next(err);
  }
}
