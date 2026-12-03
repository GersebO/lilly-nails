import { beforeEach, describe, expect, it, vi } from "vitest";
import * as GalleryItemModel from "../../../src/models/galleryItem";
import * as GalleryItemService from "../../../src/services/galleryItem";

vi.mock("../../../src/models/galleryItem");

describe("GalleryItemService.getPublic", () => {
  beforeEach(() => vi.resetAllMocks());

  it("entrega lo que retorna el model", async () => {
    vi.mocked(GalleryItemModel.getPublic).mockResolvedValue([]);
    await expect(GalleryItemService.getPublic()).resolves.toEqual([]);
  });

  it("propaga los errores del model", async () => {
    vi.mocked(GalleryItemModel.getPublic).mockRejectedValue(new Error("sin BD"));
    await expect(GalleryItemService.getPublic()).rejects.toThrow("sin BD");
  });
});
