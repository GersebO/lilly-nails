import { z } from "zod";

// PostgreSQL no admite el carácter nulo en textos
const withoutNullChar = (value: string) => !value.includes("\u0000");
const INVALID_CHARS = "El texto contiene caracteres no válidos";

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).refine(withoutNullChar, INVALID_CHARS).optional();

export const createPublicBookingSchema = z.object({
  clientName: z
    .string({ required_error: "El nombre es obligatorio" })
    .trim()
    .max(60, "El nombre admite hasta 60 caracteres")
    // Cuenta caracteres como la BD: un emoji es uno, no dos
    .refine((value) => [...value].length >= 2, "El nombre debe tener al menos 2 caracteres")
    .refine(withoutNullChar, INVALID_CHARS),
  serviceId: z
    .string({ required_error: "Elige un servicio" })
    .uuid("Elige un servicio"),
  styleRef: optionalText(120, "El estilo admite hasta 120 caracteres"),
  preferredTime: optionalText(100, "La preferencia admite hasta 100 caracteres"),
  // Campo trampa: las personas no lo ven. Si llega con texto, se descarta en el service.
  // Sin largo máximo propio: un error aquí lo delataría (el cuerpo ya está limitado a 10kb).
  website: z.string().optional(),
});

export type CreatePublicBookingInput = z.infer<typeof createPublicBookingSchema>;
