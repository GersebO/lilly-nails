// Carga inicial (ESPEC §4 y textos de la landing). Idempotente:
// el catálogo se carga una sola vez y la configuración solo agrega claves que falten,
// así nunca pisa lo que se haya editado después.
import * as GalleryItemModel from "../models/galleryItem";
import * as ServiceModel from "../models/service";
import * as SettingModel from "../models/setting";
import { upsertGalleryItemSchema } from "../schemas/galleryItem";
import { upsertServiceSchema } from "../schemas/service";
import pool from "../utils/database";
import logger from "../utils/logger";
import { galleryItems, services, settings } from "./seedContent";

const CATALOG_MARKER = "catalogSeeded";

export async function seedData(): Promise<void> {
  const existingKeys = new Set((await SettingModel.getAll()).map((s) => s.key));

  if (!existingKeys.has(CATALOG_MARKER)) {
    // Se omite lo que ya exista: permite reintentar una carga que quedó a medias
    const serviceNames = new Set((await ServiceModel.getAll()).map((s) => s.name.toLowerCase()));
    for (const [index, service] of services.entries()) {
      if (serviceNames.has(service.name.toLowerCase())) continue;
      await ServiceModel.upsert(upsertServiceSchema.parse({ ...service, sortOrder: index + 1 }));
    }

    const titles = new Set((await GalleryItemModel.getAll()).map((g) => g.title));
    for (const [index, item] of galleryItems.entries()) {
      if (titles.has(item.title)) continue;
      await GalleryItemModel.upsert(upsertGalleryItemSchema.parse({ ...item, sortOrder: index + 1 }));
    }

    await SettingModel.upsert({ key: CATALOG_MARKER, value: true, isPublic: false });
  }

  for (const [key, value] of Object.entries(settings)) {
    if (existingKeys.has(key)) continue;
    await SettingModel.upsert({ key, value, isPublic: true });
  }
}

if (require.main === module) {
  seedData()
    .then(() => logger.info("Datos iniciales cargados"))
    .catch((err) => {
      logger.error({ err }, "No se pudieron cargar los datos iniciales");
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
