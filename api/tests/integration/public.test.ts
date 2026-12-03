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

  it("agrupa las direcciones IPv6 de una misma subred /64", async () => {
    for (let i = 1; i <= 10; i++) expect((await post(`2001:db8:1:1::${i}`, valid)).status).toBe(201);
    expect((await post("2001:db8:1:1:abcd::1", valid)).status).toBe(429);
    expect((await post("2001:db8:1:2::1", valid)).status).toBe(201);
  });

  it.each([
    ["JSON mal formado", '{"clientName":"Camila",', 400],
    ["cuerpo de más de 10kb", JSON.stringify({ ...valid, website: "a".repeat(11_000) }), 413],
  ])("responde error de cliente ante %s", async (_label, body, status) => {
    const res = await request(app)
      .post("/api/v1/bookings/createPublic")
      .set("X-Forwarded-For", `198.51.100.${status % 256}`)
      .set("Content-Type", "application/json")
      .send(body);
    expect(res.status).toBe(status);
    expect(res.body.success).toBe(false);
    expect(mockDbQuery).not.toHaveBeenCalled();
  });

  it("un campo trampa muy largo tampoco se delata", async () => {
    const res = await post("203.0.113.7", { ...valid, website: "a".repeat(2000) });
    expect(res.status).toBe(201);
    expect(mockDbQuery).not.toHaveBeenCalled();
  });

  it.each([
    ["un solo emoji como nombre", { clientName: "🌸" }],
    ["carácter nulo en el nombre", { clientName: "Ca\u0000mila" }],
  ])("rechaza %s con 400", async (_label, change) => {
    const res = await post("203.0.113.8", { ...valid, ...change });
    expect(res.status).toBe(400);
    expect(mockDbQuery).not.toHaveBeenCalled();
  });
});
