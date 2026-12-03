import * as GalleryItemModel from "../models/galleryItem";
import type { GalleryItem } from "../interfaces/models/galleryItem";

export function getPublic(): Promise<GalleryItem[]> {
  return GalleryItemModel.getPublic();
}
