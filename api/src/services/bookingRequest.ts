import * as BookingRequestModel from "../models/bookingRequest";
import type { BookingReceipt, BookingRequest } from "../interfaces/models/bookingRequest";
import type { BookingFilterInput, CreatePublicBookingInput, UpsertBookingInput } from "../schemas/bookingRequest";
import logger from "../utils/logger";

/**
 * Registra una solicitud. Si el campo trampa viene lleno, se descarta en silencio
 * con la misma respuesta que un envío real. No devuelve datos de la solicitud.
 */
export async function createPublic(input: CreatePublicBookingInput): Promise<BookingReceipt> {
  if (input.website?.trim()) {
    logger.info("Solicitud descartada por campo trampa");
    return { received: true };
  }

  await BookingRequestModel.createPublic(input);
  return { received: true };
}

export function getAll(): Promise<BookingRequest[]> {
  return BookingRequestModel.getAll();
}

export function getByFields(filters: BookingFilterInput): Promise<BookingRequest[]> {
  return BookingRequestModel.getByFields(filters.status);
}

export function upsert(data: UpsertBookingInput): Promise<BookingRequest> {
  return BookingRequestModel.upsert(data);
}

export function remove(id: string): Promise<BookingRequest[]> {
  return BookingRequestModel.remove(id);
}
