import { z } from "zod";

export const upsertSettingSchema = z.object({
  id: z.string().uuid().optional(),
  key: z.string().trim().min(1).max(60),
  value: z.union([z.string(), z.number(), z.boolean(), z.null(), z.array(z.unknown()), z.record(z.unknown())]),
  isPublic: z.boolean().default(false),
});

export type UpsertSettingInput = z.infer<typeof upsertSettingSchema>;
