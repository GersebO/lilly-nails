import { z } from "zod";
import { text } from "./common";

const base = { id: z.string().uuid().optional(), isPublic: z.literal(true).default(true) };

const setting = <K extends string, V extends z.ZodTypeAny>(key: K, value: V) =>
  z.object({ ...base, key: z.literal(key), value });

const hero = z.object({
  badge: text(60, 1),
  location: text(60, 1),
  title: text(80, 1),
  titleAccent: text(80, 1),
  description: text(400, 1),
  trustItems: z.array(text(60, 1)).max(6, "Hasta 6 puntos"),
  ownerName: text(40, 1),
  showcaseTitle: text(80, 1),
  showcaseDescription: text(160, 1),
  highlightLabel: text(40, 1),
  happyClientsLabel: text(40, 1),
  floatingTitle: text(60, 1),
  floatingText: text(60, 1),
});

const about = z.object({
  title: text(80, 1),
  paragraphs: z.array(text(600, 1)).min(1, "Escribe al menos un párrafo").max(6, "Hasta 6 párrafos"),
  highlights: z.array(z.object({ title: text(30, 1), text: text(120, 1) })).max(4, "Hasta 4 destacados"),
});

/** Solo claves conocidas y con la forma que usa el sitio: un dato mal escrito no rompe la página. */
export const upsertSettingSchema = z.discriminatedUnion(
  "key",
  [
    setting("whatsappPhone", z.string().trim().regex(/^569\d{8}$/, "El número debe tener el formato 569XXXXXXXX")),
    setting(
      "instagramUser",
      z.string().trim().transform((v) => v.replace(/^@/, "")).pipe(
        z.string().regex(/^[A-Za-z0-9._]{1,30}$/, "Escribe solo el usuario de Instagram"),
      ),
    ),
    setting("availability", z.enum(["available", "full"])),
    setting("hero", hero),
    setting("about", about),
  ],
  { errorMap: (issue, ctx) => ({ message: issue.code === "invalid_union_discriminator" ? "Esa configuración no se puede editar" : ctx.defaultError }) },
);

/** Lo que recibe la base; los scripts también guardan claves privadas. */
export interface UpsertSettingInput {
  id?: string;
  key: string;
  value: unknown;
  isPublic: boolean;
}
