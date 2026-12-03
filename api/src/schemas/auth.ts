import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string({ required_error: "El correo es obligatorio" })
    .trim()
    .toLowerCase()
    .email("El correo no es válido")
    .max(255),
  password: z
    .string({ required_error: "La contraseña es obligatoria" })
    .min(1, "La contraseña es obligatoria")
    .max(72, "La contraseña es demasiado larga"),
});

export type LoginInput = z.infer<typeof loginSchema>;
