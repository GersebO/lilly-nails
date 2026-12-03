// src/middlewares/errorHandler.ts
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import logger from "../utils/logger";
import config from "../utils/config";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.fatal(
        {
          err,
          stack: err.stack,
          url: req.originalUrl,
          method: req.method,
        },
        "Error no operacional — requiere atención inmediata",
      );
    } else {
      logger.error({
        err: err.message,
        statusCode: err.statusCode,
        url: req.originalUrl,
        method: req.method,
        ...(config.isDev && { stack: err.stack }),
      });
    }

    res.status(err.statusCode).json({
      success: false,
      data: null,
      error: err.message,
    });
    return;
  }

  // Cuerpo rechazado por express.json (mal formado o muy grande): es error del cliente.
  // No se registra el error completo porque incluye el cuerpo, con datos personales.
  const { type, status } = err as Error & { type?: unknown; status?: unknown };
  if (typeof type === "string" && typeof status === "number" && status >= 400 && status < 500) {
    logger.warn(
      { type, statusCode: status, url: req.originalUrl, method: req.method },
      "Cuerpo de la solicitud rechazado",
    );
    res.status(status).json({
      success: false,
      data: null,
      error:
        status === 413
          ? "La solicitud es demasiado grande"
          : "El formato de la solicitud no es válido",
    });
    return;
  }

  logger.fatal(
    {
      err,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
    },
    "Error inesperado no controlado",
  );

  res.status(500).json({
    success: false,
    data: null,
    error: "Error interno del servidor",
  });
}
