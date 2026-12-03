// Rutas del panel: permisos, validación y lo que llega a la base.
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockDbQuery } = vi.hoisted(() => ({ mockDbQuery: vi.fn() }));

vi.mock("../../src/utils/database", () => ({
  default: { connect: vi.fn() },
  dbQuery: mockDbQuery,
  testConnection: vi.fn(),
}));

import app from "../../src/app";
import { generateTokenPair } from "../../src/utils/jwt";
import type { UserRole } from "../../src/interfaces/response";
import { settings } from "../../src/scripts/seedContent";

const ID = "7b0f6f0e-3c0e-4c43-9a55-1f1d7f6f2b10";
const bearer = (role: UserRole) => `Bearer ${generateTokenPair({ sub: ID, email: "a@b.cl", role }).accessToken}`;
const PRIVATE = [
  ["get", "/api/v1/bookings/getAll"],
  ["get", "/api/v1/bookings/getByFields?status=nueva"],
  ["post", "/api/v1/bookings/upsert"],
  ["delete", `/api/v1/bookings/remove/${ID}`],
  ["get", "/api/v1/services/getAll"],
  ["post", "/api/v1/services/upsert"],
  ["delete", `/api/v1/services/remove/${ID}`],
  ["get", "/api/v1/settings/getAll"],
  ["post", "/api/v1/settings/upsert"],
] as const;

const asAdmin = (method: "get" | "post" | "delete", url: string) =>
  request(app)[method](url).set("Authorization", bearer("admin"));
const businessCalls = () => mockDbQuery.mock.calls.filter(([sql]) => !String(sql).includes("blacklist"));

describe("rutas del panel", () => {
  beforeEach(() => {
    mockDbQuery.mockReset();
    mockDbQuery.mockImplementation(async (sql: string) => {
      if (sql.includes("blacklist_exists")) return { blacklisted: false };
      if (sql.includes("setting_get_all")) return [{ id: ID, key: "availability", value: "available", isPublic: true }];
      return [];
    });
  });

  it.each(PRIVATE)("%s %s sin sesión responde 401", async (method, url) => {
    expect((await request(app)[method](url)).status).toBe(401);
    expect(mockDbQuery).not.toHaveBeenCalled();
  });

  it.each(PRIVATE)("%s %s con otro rol responde 403", async (method, url) => {
    const res = await request(app)[method](url).set("Authorization", bearer("editor"));
    expect(res.status).toBe(403);
    expect(businessCalls()).toHaveLength(0);
  });

  it("filtra solicitudes por estado y rechaza uno desconocido", async () => {
    expect((await asAdmin("get", "/api/v1/bookings/getByFields?status=nueva")).status).toBe(200);
    expect(businessCalls()[0][1]).toEqual(["nueva"]);
    expect((await asAdmin("get", "/api/v1/bookings/getByFields?status=otra")).status).toBe(400);
  });

  it("guarda estado, fecha y nota de una solicitud", async () => {
    const res = await asAdmin("post", "/api/v1/bookings/upsert").send({
      id: ID, status: "confirmada", confirmedAt: "2026-12-10T15:00:00.000Z", internalNote: "  ",
    });
    expect(res.status).toBe(200);
    expect(businessCalls()[0][1]).toEqual([ID, "confirmada", "2026-12-10T15:00:00.000Z", null]);
  });

  it("no crea solicitudes desde el panel ni borra con un id mal escrito", async () => {
    expect((await asAdmin("post", "/api/v1/bookings/upsert").send({ status: "nueva" })).status).toBe(400);
    expect((await asAdmin("delete", "/api/v1/bookings/remove/1")).status).toBe(400);
    expect(businessCalls()).toHaveLength(0);
  });

  it("crea un servicio con 201 y rechaza un precio negativo", async () => {
    expect((await asAdmin("post", "/api/v1/services/upsert").send({ name: "Nuevo", priceClp: 9000 })).status).toBe(201);
    const bad = await asAdmin("post", "/api/v1/services/upsert").send({ name: "Nuevo", priceClp: -1 });
    expect(bad.status).toBe(400);
    expect(bad.body.details[0].field).toBe("priceClp");
  });

  it("actualiza la configuración existente por su clave, siempre pública", async () => {
    const res = await asAdmin("post", "/api/v1/settings/upsert").send({ key: "availability", value: "full" });
    expect(res.status).toBe(200);
    expect(businessCalls()[1][1]).toEqual([ID, "availability", '"full"', true]);
  });

  it.each(["whatsappPhone", "instagramUser", "availability", "hero", "about"])(
    "acepta el contenido inicial de %s",
    async (key) => {
      expect((await asAdmin("post", "/api/v1/settings/upsert").send({ key, value: settings[key] })).status).toBe(200);
    },
  );

  it.each([
    [{ key: "catalogSeeded", value: false }],
    [{ key: "otra", value: "x" }],
    [{ key: "whatsappPhone", value: "123" }],
    [{ key: "availability", value: "quizás" }],
    [{ key: "hero", value: { title: "solo esto" } }],
    [{ key: "about", value: { title: "x", paragraphs: [], highlights: [] } }],
    [{ key: "instagramUser", value: "https://otro.sitio" }],
    [{ key: "availability", value: "full", isPublic: false }],
  ])("rechaza %j", async (body) => {
    expect((await asAdmin("post", "/api/v1/settings/upsert").send(body)).status).toBe(400);
    expect(businessCalls()).toHaveLength(0);
  });
});
