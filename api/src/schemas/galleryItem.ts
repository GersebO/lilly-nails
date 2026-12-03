import { z } from "zod";
import { text } from "./common";

export const upsertGalleryItemSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(120).default(""),
  description: z.string().trim().max(400).default(""),
  imagePath: z.string().max(255).nullish(),
  thumbPath: z.string().max(255).nullish(),
  emoji: z.string().trim().min(1).max(16).default("💅"),
  gradientKey: z.string().trim().min(1).max(30).default("blush"),
  published: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export type UpsertGalleryItemInput = z.infer<typeof upsertGalleryItemSchema>;

const editable = {
  title: text(120, 1),
  subtitle: text(120).default(""),
  description: text(400).default(""),
  sortOrder: z.coerce
    .number({ invalid_type_error: "El orden es un número" })
    .int("El orden es un número entero")
    .min(0, "El orden no puede ser negativo")
    .max(9999, "El orden es demasiado alto")
    .default(0),
};

/** Edición desde el panel: las rutas de las fotos las pone solo el servidor. */
export const editGalleryItemSchema = z
  .object({ ...editable, id: z.string().uuid("Identificador no válido"), published: z.boolean().default(true) })
  .strict("Dato no permitido");

/** Campos que acompañan a la foto en el formulario (llegan como texto). */
export const uploadGalleryItemSchema = z
  .object({
    ...editable,
    id: z.string().uuid("Identificador no válido").optional(),
    published: z.enum(["true", "false"]).default("true").transform((value) => value === "true"),
  })
  .strict("Dato no permitido");

export type EditGalleryItemInput = z.infer<typeof editGalleryItemSchema>;
export type UploadGalleryItemInput = z.infer<typeof uploadGalleryItemSchema>;
