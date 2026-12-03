import * as GalleryItemModel from "../models/galleryItem";
import type { GalleryItem } from "../interfaces/models/galleryItem";
import type { EditGalleryItemInput, UploadGalleryItemInput } from "../schemas/galleryItem";
import { removeImages, storeImage } from "../utils/imageProcessor";

export function getPublic(): Promise<GalleryItem[]> {
  return GalleryItemModel.getPublic();
}

export function getAll(): Promise<GalleryItem[]> {
  return GalleryItemModel.getAll();
}

/** Cambia textos, orden y visibilidad; la foto y el diseño de respaldo se conservan. */
export async function edit(data: EditGalleryItemInput): Promise<GalleryItem> {
  const current = await GalleryItemModel.getById(data.id);
  return GalleryItemModel.upsert({ ...current, ...data });
}

/** Foto nueva, o reemplazo de la foto de un trabajo existente. */
export async function upload(data: UploadGalleryItemInput, file: Buffer): Promise<GalleryItem> {
  const current = data.id ? await GalleryItemModel.getById(data.id) : null;
  const stored = await storeImage(file);
  let saved: GalleryItem;
  try {
    saved = await GalleryItemModel.upsert({
      emoji: current?.emoji ?? "💅",
      gradientKey: current?.gradientKey ?? "blush",
      ...data,
      ...stored,
    });
  } catch (err) {
    await removeImages(stored.imagePath, stored.thumbPath);
    throw err;
  }
  await removeImages(current?.imagePath, current?.thumbPath);
  return saved;
}

/** Al borrar un trabajo, su foto deja de estar publicada. */
export async function remove(id: string): Promise<GalleryItem[]> {
  const current = await GalleryItemModel.getById(id);
  const list = await GalleryItemModel.remove(id);
  await removeImages(current.imagePath, current.thumbPath);
  return list;
}
