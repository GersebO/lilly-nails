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

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await GalleryItemService.getAll());
  } catch (err) {
    next(err);
  }
}

export async function edit(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await GalleryItemService.edit(req.body));
  } catch (err) {
    next(err);
  }
}

export async function upload(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await GalleryItemService.upload(req.body, req.file!.buffer), req.body.id ? 200 : 201);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await GalleryItemService.remove(req.params.id as string));
  } catch (err) {
    next(err);
  }
}
