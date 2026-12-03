import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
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
import { NotFoundError } from "../../src/utils/errors";

const user = { id: "7b0f6f0e-3c0e-4c43-9a55-1f1d7f6f2b10", email: "a@b.cl", role: "admin" as const };
const tokens = () => generateTokenPair({ sub: user.id, email: user.email, role: user.role });
const login = (ip: string, body: object) =>
  request(app).post("/api/v1/auth/login").set("X-Forwarded-For", ip).send(body);

describe("/auth", () => {
  // Con llaves: si beforeEach retorna el mock, vitest lo ejecuta como limpieza
  beforeEach(() => {
    mockDbQuery.mockReset();
  });

  it("al entrar deja el refresh solo en una cookie protegida", async () => {
    mockDbQuery.mockImplementation(async (sql: string) =>
      sql.includes("user_get_by_email")
        ? { ...user, isActive: true, passwordHash: bcrypt.hashSync("clave-correcta", 4) }
        : { id: "t1" },
    );
    const res = await login("203.0.113.101", { email: "A@B.cl ", password: "clave-correcta" });
    expect(res.status).toBe(200);
    expect(Object.keys(res.body.data)).toEqual(["accessToken"]);
    const cookie = String(res.headers["set-cookie"]);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Strict");
    expect(cookie).toContain("Path=/api/v1/auth");
  });

  it("bloquea tras 10 intentos fallidos desde la misma IP", async () => {
    mockDbQuery.mockRejectedValue(new NotFoundError());
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) {
      statuses.push((await login("203.0.113.102", { email: "a@b.cl", password: "mala" })).status);
    }
    expect(statuses).toEqual([...Array(10).fill(401), 429]);
  }, 30000);

  it("sin cookie no hay sesión", async () => {
    const res = await request(app).post("/api/v1/auth/refresh");
    expect(res.status).toBe(401);
    expect(mockDbQuery).not.toHaveBeenCalled();
  });

  it.each([
    ["sin token", undefined],
    ["token falso", "Bearer abc.def.ghi"],
    ["firmado con otra clave", `Bearer ${jwt.sign({ sub: user.id, role: "admin", jti: "x" }, "otra-clave")}`],
    ["refresh usado como access", `Bearer ${tokens().refreshToken}`],
  ])("/me responde 401: %s", async (_name, header) => {
    const req = request(app).get("/api/v1/auth/me");
    const res = await (header ? req.set("Authorization", header) : req);
    expect(res.status).toBe(401);
    expect(mockDbQuery).not.toHaveBeenCalled();
  });

  it("un token revocado al salir ya no sirve", async () => {
    mockDbQuery.mockResolvedValue({ blacklisted: true });
    const res = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${tokens().accessToken}`);
    expect(res.status).toBe(401);
  });

  it("/me entrega el perfil", async () => {
    mockDbQuery.mockImplementation(async (sql: string) =>
      sql.includes("blacklist") ? { blacklisted: false } : user,
    );
    const res = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${tokens().accessToken}`);
    expect(res.body.data).toEqual(user);
  });
});
