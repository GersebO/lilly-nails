import * as SettingModel from "../models/setting";
import { removeImages, storeImage } from "../utils/imageProcessor";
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

const PROFILE_KEY = "profileImagePath";

/** La anterior se borra recién cuando la base ya apunta a la nueva. */
async function replaceProfilePhoto(path: string | null): Promise<Setting> {
  const previous = (await SettingModel.getAll()).find((s) => s.key === PROFILE_KEY)?.value;
  const saved = await upsert({ key: PROFILE_KEY, value: path, isPublic: true });
  if (typeof previous === "string") await removeImages(previous);
  return saved;
}

/** La foto de perfil se muestra pequeña: solo se conserva la versión de 480 px. */
export async function uploadProfilePhoto(file: Buffer): Promise<Setting> {
  const stored = await storeImage(file);
  await removeImages(stored.imagePath);
  try {
    return await replaceProfilePhoto(stored.thumbPath);
  } catch (err) {
    await removeImages(stored.thumbPath);
    throw err;
  }
}

export function removeProfilePhoto(): Promise<Setting> {
  return replaceProfilePhoto(null);
}
