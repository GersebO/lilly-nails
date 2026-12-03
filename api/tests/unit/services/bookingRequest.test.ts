import { beforeEach, describe, expect, it, vi } from "vitest";
import * as BookingRequestModel from "../../../src/models/bookingRequest";
import * as BookingRequestService from "../../../src/services/bookingRequest";
import { createPublicBookingSchema } from "../../../src/schemas/bookingRequest";
import { ValidationError } from "../../../src/utils/errors";

vi.mock("../../../src/models/bookingRequest");

const input = { clientName: "Camila", serviceId: "7b0f6f0e-3c0e-4c43-9a55-1f1d7f6f2b10" };

describe("BookingRequestService.createPublic", () => {
  beforeEach(() => vi.resetAllMocks());

  it("guarda la solicitud y responde solo el acuse", async () => {
    await expect(BookingRequestService.createPublic(input)).resolves.toEqual({ received: true });
    expect(BookingRequestModel.createPublic).toHaveBeenCalledWith(input);
  });

  it("descarta en silencio cuando el campo trampa viene lleno", async () => {
    await expect(
      BookingRequestService.createPublic({ ...input, website: "http://spam.example" }),
    ).resolves.toEqual({ received: true });
    expect(BookingRequestModel.createPublic).not.toHaveBeenCalled();
  });

  it("propaga el error de servicio no disponible (AP422)", async () => {
    vi.mocked(BookingRequestModel.createPublic).mockRejectedValue(new ValidationError("x"));
    await expect(BookingRequestService.createPublic(input)).rejects.toBeInstanceOf(ValidationError);
  });
});

describe("createPublicBookingSchema", () => {
  it("recorta espacios antes de validar el largo del nombre", () => {
    expect(createPublicBookingSchema.safeParse({ ...input, clientName: " a " }).success).toBe(false);
    expect(createPublicBookingSchema.parse({ ...input, clientName: "  Ana " }).clientName).toBe("Ana");
  });

  it.each([
    ["nombre de 61 caracteres", { clientName: "a".repeat(61) }],
    ["servicio ausente", { serviceId: undefined }],
    ["preferencia de 101 caracteres", { preferredTime: "a".repeat(101) }],
  ])("rechaza %s", (_label, change) => {
    expect(createPublicBookingSchema.safeParse({ ...input, ...change }).success).toBe(false);
  });
});
