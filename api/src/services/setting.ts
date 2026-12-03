import * as SettingModel from "../models/setting";
import type { PublicSettings } from "../interfaces/models/setting";

export function getPublic(): Promise<PublicSettings> {
  return SettingModel.getPublic();
}
