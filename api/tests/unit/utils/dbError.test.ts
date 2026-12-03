import { describe, it, expect } from "vitest";
import { mapDbError } from "../../../src/utils/dbError";
import {
  NotFoundError,
  ConflictError,
  ValidationError,
} from "../../../src/utils/errors";

describe("mapDbError", () => {
  it("traduce AP404 a NotFoundError preservando el mensaje en español", () => {
    const mapped = mapDbError({ code: "AP404", message: "Servicio no encontrado" });
    expect(mapped).toBeInstanceOf(NotFoundError);
    expect((mapped as NotFoundError).message).toBe("Servicio no encontrado");
  });

  it("traduce AP409 a ConflictError preservando el mensaje", () => {
    const mapped = mapDbError({ code: "AP409", message: "Ya existe un servicio con ese nombre" });
    expect(mapped).toBeInstanceOf(ConflictError);
    expect((mapped as ConflictError).message).toBe("Ya existe un servicio con ese nombre");
  });

  it("traduce AP422 a ValidationError preservando el mensaje", () => {
    const mapped = mapDbError({ code: "AP422", message: "Debe indicar al menos un filtro" });
    expect(mapped).toBeInstanceOf(ValidationError);
    expect((mapped as ValidationError).message).toBe("Debe indicar al menos un filtro");
  });

  it("traduce 23505 a ConflictError con mensaje genérico sin filtrar detalles", () => {
    const mapped = mapDbError({
      code: "23505",
      message: "duplicate key value violates unique constraint service_name_idx",
      constraint: "service_name_idx",
    });
    expect(mapped).toBeInstanceOf(ConflictError);
    expect((mapped as ConflictError).message).toBe("El registro ya existe");
  });

  it("traduce 22P02 a ValidationError con mensaje genérico", () => {
    const mapped = mapDbError({
      code: "22P02",
      message: "invalid input syntax for type uuid",
    });
    expect(mapped).toBeInstanceOf(ValidationError);
    expect((mapped as ValidationError).message).toBe("Datos inválidos");
  });

  it("retorna errores desconocidos sin modificar para que respondan 500", () => {
    const raw = { code: "42703", message: "column foo does not exist" };
    expect(mapDbError(raw)).toBe(raw);
  });
});
