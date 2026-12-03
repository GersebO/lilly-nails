import * as ServiceModel from "../models/service";
import type { Service } from "../interfaces/models/service";

export function getPublic(): Promise<Service[]> {
  return ServiceModel.getPublic();
}
