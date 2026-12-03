import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const { mockDbQuery } = vi.hoisted(() => ({ mockDbQuery: vi.fn() }));

vi.mock("../../src/utils/database", () => ({
  default: { connect: vi.fn() },
  dbQuery: mockDbQuery,
  testConnection: vi.fn(),
}));

import app from "../../src/app";
import { ValidationError } from "../../src/utils/errors";

const valid = { clientName: "Camila", serviceId: "7b0f6f0e-3c0e-4c43-9a55-1f1d7f6f2b10" };

/** Cada caso usa su propia IP para no compartir el contador del límite. */
const post = (ip: string, body: object) =>
  request(app).post("/api/v1/bookings/createPublic").set("X-Forwarded-For", ip).send(body);

describe("API pública", () => {
  beforeEach(() => {
    mockDbQuery.mockReset();
    mockDbQuery.mockResolvedValue([]);
  });

  it.each([
    ["/api/v1/services/getPublic", "app.service_get_public()"],
    ["/api/v1/gallery/getPublic", "app.gallery_item_get_public()"],
    ["/api/v1/settings/getPublic", "app.setting_get_public()"],
  ])("GET %s responde sin autenticación usando solo la función pública", async (url, fn) => {
    const res = await request(app).get(url);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockDbQuery).toHaveBeenCalledWith(expect.stringContaining(fn));
  });

  it("registra una solicitud válida con 201", async () => {
    const res = await post("203.0.113.1", valid);
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ received: true });
    expect(mockDbQuery).toHaveBeenCalledWith(
      expect.stringContaining("booking_request_create_public"),
      ["Camila", valid.serviceId, null, null],
    );
  });

  it("rechaza datos inválidos con 400 y detalle, sin tocar la BD", async () => {
    const res = await post("203.0.113.2", { clientName: "A", serviceId: "nada" });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d: { field: string }) => d.field)).toEqual(["clientName", "serviceId"]);
    expect(mockDbQuery).not.toHaveBeenCalled();
  });

  it("responde 400 cuando el servicio no está disponible", async () => {
    mockDbQuery.mockRejectedValue(new ValidationError("El servicio seleccionado no está disponible"));
    const res = await post("203.0.113.3", valid);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("El servicio seleccionado no está disponible");
  });

  it("el campo trampa responde igual que un envío real y no guarda", async () => {
    const res = await post("203.0.113.4", { ...valid, website: "spam" });
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ received: true });
    expect(mockDbQuery).not.toHaveBeenCalled();
  });

  it("limita los envíos por IP sin afectar a otra", async () => {
    for (let i = 0; i < 10; i++) expect((await post("203.0.113.5", valid)).status).toBe(201);
    expect((await post("203.0.113.5", valid)).status).toBe(429);
    expect((await post("203.0.113.6", valid)).status).toBe(201);
  });
});
