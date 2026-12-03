// src/utils/dbError.ts
import {
  AppError,
  NotFoundError,
  ConflictError,
  ValidationError,
} from "./errors";
import logger from "./logger";

interface PgError {
  code?: string;
  message: string;
  detail?: string;
  constraint?: string;
  table?: string;
  schema?: string;
}

function isPgError(err: unknown): err is PgError {
  return (
    typeof err === "object" &&
    err !== null &&
    typeof (err as PgError).code === "string"
  );
}

/**
 * Convierte un error de PostgreSQL en un AppError.
 * Espejo exacto del catálogo de códigos de db-guide.md (§6.3).
 */
export function mapDbError(err: unknown): unknown {
  if (err instanceof AppError || !isPgError(err)) return err;

  const { code, message, detail, constraint, table } = err;

  switch (code) {
    case "AP404":
      return new NotFoundError(message);
    case "AP409":
      return new ConflictError(message);
    case "AP422":
      return new ValidationError(message);
  }

  const nativeLog = { code, detail, constraint, table };

  switch (code) {
    case "23505":
      logger.warn(nativeLog, "Violación de unicidad en BD");
      return new ConflictError("El registro ya existe");
    case "23503":
      logger.warn(nativeLog, "Violación de FK en BD");
      return new ConflictError("Referencia a un registro inexistente o en uso");
    case "23502":
    case "23514":
    case "22P02":
    case "22001":
      logger.warn(nativeLog, "Dato inválido rechazado por la BD");
      return new ValidationError("Datos inválidos");
    default:
      return err;
  }
}
