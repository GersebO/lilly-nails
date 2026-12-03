import { dbQuery } from "../utils/database";
import * as queries from "../queries/setting";
import type { PublicSettings, Setting } from "../interfaces/models/setting";
import type { UpsertSettingInput } from "../schemas/setting";

export function getPublic(): Promise<PublicSettings> {
  return dbQuery<PublicSettings>(queries.getPublic);
}

export function getAll(): Promise<Setting[]> {
  return dbQuery<Setting[]>(queries.getAll);
}

export function upsert(data: UpsertSettingInput): Promise<Setting> {
  return dbQuery<Setting>(queries.upsert, [
    data.id ?? null,
    data.key,
    JSON.stringify(data.value),
    data.isPublic,
  ]);
}
