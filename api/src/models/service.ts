import { dbQuery } from "../utils/database";
import * as queries from "../queries/service";
import type { Service } from "../interfaces/models/service";
import type { UpsertServiceInput } from "../schemas/service";

export function getPublic(): Promise<Service[]> {
  return dbQuery<Service[]>(queries.getPublic);
}

export function getAll(): Promise<Service[]> {
  return dbQuery<Service[]>(queries.getAll);
}

export function upsert(data: UpsertServiceInput): Promise<Service> {
  return dbQuery<Service>(queries.upsert, [
    data.id ?? null,
    data.name,
    data.description,
    // pg convertiría un array en array SQL: se envía como texto JSON
    JSON.stringify(data.features),
    data.priceClp,
    data.priceType,
    data.priceUnit ?? null,
    data.icon,
    data.featured,
    data.active,
    data.sortOrder,
  ]);
}

export function remove(id: string): Promise<Service[]> {
  return dbQuery<Service[]>(queries.remove, [id]);
}
