import { z } from "zod";
import { text } from "./common";

export const upsertServiceSchema = z.object({
  id: z.string().uuid().optional(),
  name: text(120, 1),
  description: text(600).default(""),
  features: z.array(text(80, 1)).max(10, "Hasta 10 características").default([]),
  priceClp: z
    .number({ required_error: "Escribe el precio", invalid_type_error: "Escribe el precio" })
    .int("El precio va sin decimales")
    .min(0, "El precio no puede ser negativo")
    .max(10_000_000, "El precio es demasiado alto"),
  priceType: z.enum(["from", "fixed"]).default("from"),
  priceUnit: text(40).nullish(),
  icon: text(40, 1).default("sparkles"),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: z
    .number({ invalid_type_error: "El orden es un número" })
    .int("El orden es un número entero")
    .min(0, "El orden no puede ser negativo")
    .max(9999, "El orden es demasiado alto")
    .default(0),
});

export type UpsertServiceInput = z.infer<typeof upsertServiceSchema>;
