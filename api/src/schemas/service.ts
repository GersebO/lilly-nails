import { z } from "zod";

export const upsertServiceSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(600).default(""),
  features: z.array(z.string().trim().min(1).max(80)).max(10).default([]),
  priceClp: z.number().int().min(0).max(10_000_000),
  priceType: z.enum(["from", "fixed"]).default("from"),
  priceUnit: z.string().trim().max(40).nullish(),
  icon: z.string().trim().min(1).max(40).default("sparkles"),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export type UpsertServiceInput = z.infer<typeof upsertServiceSchema>;
