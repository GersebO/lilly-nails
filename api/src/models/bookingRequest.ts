import { dbQuery } from "../utils/database";
import * as queries from "../queries/bookingRequest";
import type { BookingRequest } from "../interfaces/models/bookingRequest";
import type { CreatePublicBookingInput, UpsertBookingInput } from "../schemas/bookingRequest";

export function createPublic(data: CreatePublicBookingInput): Promise<BookingRequest> {
  return dbQuery<BookingRequest>(queries.createPublic, [
    data.clientName,
    data.serviceId,
    data.styleRef ?? null,
    data.preferredTime ?? null,
  ]);
}

export function getAll(): Promise<BookingRequest[]> {
  return dbQuery<BookingRequest[]>(queries.getAll);
}

export function getByFields(status: string): Promise<BookingRequest[]> {
  return dbQuery<BookingRequest[]>(queries.getByFields, [status]);
}

export function upsert(data: UpsertBookingInput): Promise<BookingRequest> {
  return dbQuery<BookingRequest>(queries.upsert, [
    data.id,
    data.status,
    data.confirmedAt ?? null,
    data.internalNote || null,
  ]);
}

export function remove(id: string): Promise<BookingRequest[]> {
  return dbQuery<BookingRequest[]>(queries.remove, [id]);
}
