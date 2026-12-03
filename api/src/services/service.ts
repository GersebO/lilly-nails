import * as ServiceModel from "../models/service";
import type { Service } from "../interfaces/models/service";
import type { UpsertServiceInput } from "../schemas/service";

export function getPublic(): Promise<Service[]> {
  return ServiceModel.getPublic();
}

export function getAll(): Promise<Service[]> {
  return ServiceModel.getAll();
}

export function upsert(data: UpsertServiceInput): Promise<Service> {
  return ServiceModel.upsert(data);
}

export function remove(id: string): Promise<Service[]> {
  return ServiceModel.remove(id);
}
