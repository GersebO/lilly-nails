import { z } from "zod";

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
