import * as BookingRequestModel from "../models/bookingRequest";
import type { BookingReceipt } from "../interfaces/models/bookingRequest";
import type { CreatePublicBookingInput } from "../schemas/bookingRequest";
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
