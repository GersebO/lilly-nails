import * as SettingModel from "../models/setting";
import type { PublicSettings, Setting } from "../interfaces/models/setting";

export function getPublic(): Promise<PublicSettings> {
  return SettingModel.getPublic();
}

export function getAll(): Promise<Setting[]> {
  return SettingModel.getAll();
}

/** El panel guarda por clave: si ya existe se actualiza, si no se crea. */
export async function upsert(data: { key: string; value: unknown; isPublic: boolean }): Promise<Setting> {
  const current = (await SettingModel.getAll()).find((s) => s.key === data.key);
  return SettingModel.upsert({ key: data.key, value: data.value, isPublic: data.isPublic, id: current?.id });
}
