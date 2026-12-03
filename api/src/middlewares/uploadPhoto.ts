import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { AppError, ValidationError } from "../utils/errors";
import { MAX_UPLOAD_BYTES } from "../utils/imageProcessor";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 8, fieldSize: 2048, parts: 9 },
}).single("photo");

/** Recibe una sola foto en el campo "photo". Va siempre después de comprobar la sesión. */
export function uploadPhoto(req: Request, res: Response, next: NextFunction): void {
  upload(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return next(new AppError("La foto supera los 10 MB", 413));
    }
    if (err) return next(new ValidationError("No se pudo recibir la foto"));
    if (!req.file) return next(new ValidationError("Elige una foto"));
    next();
  });
}
