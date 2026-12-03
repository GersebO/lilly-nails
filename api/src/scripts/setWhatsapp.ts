// Cambia el número de WhatsApp público. Lo usa deploy/set-whatsapp.sh.
import * as SettingModel from "../models/setting";
import { upsertSettingSchema } from "../schemas/setting";
import pool from "../utils/database";
import logger from "../utils/logger";

const KEY = "whatsappPhone";

export async function setWhatsapp(phone: string): Promise<void> {
  if (!/^569\d{8}$/.test(phone)) {
    throw new Error("El número debe tener el formato 569XXXXXXXX");
  }
  const current = (await SettingModel.getAll()).find((s) => s.key === KEY);
  await SettingModel.upsert(
    upsertSettingSchema.parse({ id: current?.id, key: KEY, value: phone, isPublic: true }),
  );
}

if (require.main === module) {
  setWhatsapp(process.env.WHATSAPP_PHONE ?? "")
    .then(() => logger.info("Número de WhatsApp actualizado"))
    .catch((err) => {
      logger.error({ err }, "No se pudo cambiar el número de WhatsApp");
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
