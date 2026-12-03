import { z } from "zod";

export const idParamSchema = z.object({ id: z.string().uuid("Identificador no válido") });

// PostgreSQL no admite el carácter nulo en textos
export const text = (max: number, min = 0) =>
  z
    .string({ required_error: "Este campo es obligatorio" })
    .trim()
    .max(max, `Admite hasta ${max} caracteres`)
    .min(min, "Este campo es obligatorio")
    .refine((value) => !value.includes("\u0000"), "El texto contiene caracteres no válidos");
