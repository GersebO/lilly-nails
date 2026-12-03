import { z } from "zod";

export const createPublicBookingSchema = z.object({
  clientName: z
    .string({ required_error: "El nombre es obligatorio" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(60, "El nombre admite hasta 60 caracteres"),
  serviceId: z
    .string({ required_error: "Elige un servicio" })
    .uuid("Elige un servicio"),
  styleRef: z.string().trim().max(120, "El estilo admite hasta 120 caracteres").optional(),
  preferredTime: z
    .string()
    .trim()
    .max(100, "La preferencia admite hasta 100 caracteres")
    .optional(),
  // Campo trampa: las personas no lo ven. Si llega con texto, se descarta en el service.
  website: z.string().max(500).optional(),
});

export type CreatePublicBookingInput = z.infer<typeof createPublicBookingSchema>;
