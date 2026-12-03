import { dbQuery } from "../utils/database";
import * as queries from "../queries/galleryItem";
import type { GalleryItem } from "../interfaces/models/galleryItem";
import type { UpsertGalleryItemInput } from "../schemas/galleryItem";

export function getPublic(): Promise<GalleryItem[]> {
  return dbQuery<GalleryItem[]>(queries.getPublic);
}

export function getAll(): Promise<GalleryItem[]> {
  return dbQuery<GalleryItem[]>(queries.getAll);
}

export function upsert(data: UpsertGalleryItemInput): Promise<GalleryItem> {
  return dbQuery<GalleryItem>(queries.upsert, [
    data.id ?? null,
    data.title,
    data.subtitle,
    data.description,
    data.imagePath ?? null,
    data.thumbPath ?? null,
    data.emoji,
    data.gradientKey,
    data.published,
    data.sortOrder,
  ]);
}

export function getById(id: string): Promise<GalleryItem> {
  return dbQuery<GalleryItem>(queries.getById, [id]);
}

export function remove(id: string): Promise<GalleryItem[]> {
  return dbQuery<GalleryItem[]>(queries.remove, [id]);
}
