// El sitio envía la solicitud como formulario (evita la consulta previa de CORS).
import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const { mockDbQuery } = vi.hoisted(() => ({ mockDbQuery: vi.fn() }));

vi.mock("../../src/utils/database", () => ({
  default: { connect: vi.fn() },
  dbQuery: mockDbQuery,
  testConnection: vi.fn(),
}));

import app from "../../src/app";

const serviceId = "7b0f6f0e-3c0e-4c43-9a55-1f1d7f6f2b10";

describe("POST /bookings/createPublic como formulario", () => {
  beforeEach(() => {
    mockDbQuery.mockReset();
    mockDbQuery.mockResolvedValue({ received: true });
  });

  it("registra la solicitud enviada desde el origen permitido", async () => {
    const res = await request(app)
      .post("/api/v1/bookings/createPublic")
      .set("Origin", "http://localhost:3030")
      .set("X-Forwarded-For", "203.0.113.60")
      .set("Content-Type", "application/x-www-form-urlencoded")
      .send(new URLSearchParams({ clientName: "Camila Muñoz", serviceId, styleRef: "French Floral & Menta" }).toString());

    expect(res.status).toBe(201);
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:3030");
    expect(mockDbQuery).toHaveBeenCalledWith(
      expect.stringContaining("booking_request_create_public"),
      ["Camila Muñoz", serviceId, "French Floral & Menta", null],
    );
  });
});
