import { dbQuery } from "../utils/database";
import * as queries from "../queries/bookingRequest";
import type { BookingRequest } from "../interfaces/models/bookingRequest";
import type { CreatePublicBookingInput } from "../schemas/bookingRequest";

export function createPublic(data: CreatePublicBookingInput): Promise<BookingRequest> {
  return dbQuery<BookingRequest>(queries.createPublic, [
    data.clientName,
    data.serviceId,
    data.styleRef ?? null,
    data.preferredTime ?? null,
  ]);
}
