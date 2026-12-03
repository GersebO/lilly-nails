// Atributos de la cookie tal como salen en producción, renovación y cierre de sesión.
import request from "supertest";
import { describe, expect, it, vi } from "vitest";

const { mockDbQuery } = vi.hoisted(() => {
  process.env.NODE_ENV = "production";
  return { mockDbQuery: vi.fn() };
});

vi.mock("../../src/utils/database", () => ({
  default: { connect: vi.fn() },
  dbQuery: mockDbQuery,
  testConnection: vi.fn(),
}));
vi.mock("../../src/utils/logger", () => ({
  default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), fatal: vi.fn(), debug: vi.fn() },
}));

import app from "../../src/app";
import { generateTokenPair } from "../../src/utils/jwt";

const user = { id: "7b0f6f0e-3c0e-4c43-9a55-1f1d7f6f2b10", email: "a@b.cl", role: "admin" as const };
const tokens = () => generateTokenPair({ sub: user.id, email: user.email, role: user.role });

describe("cookie de sesión", () => {
  it("renovar entrega otra cookie protegida y un access token", async () => {
    mockDbQuery.mockImplementation(async (sql: string) => {
      if (sql.includes("get_by_hash")) return { id: "t1", userId: user.id, revokedAt: null };
      return sql.includes("get_active_by_id") ? user : { id: "t2" };
    });
    const current = tokens().refreshToken;
    const res = await request(app).post("/api/v1/auth/refresh").set("Cookie", `refreshToken=${current}`);
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    const cookie = String(res.headers["set-cookie"]);
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Path=/api/v1/auth/refresh");
    expect(cookie).not.toContain(current);
  });

  it("salir sin token responde 401", async () => {
    expect((await request(app).post("/api/v1/auth/logout")).status).toBe(401);
  });

  it("salir borra la cookie", async () => {
    mockDbQuery.mockImplementation(async (sql: string) =>
      sql.includes("blacklist_exists") ? { blacklisted: false } : {},
    );
    const res = await request(app)
      .post("/api/v1/auth/logout")
      .set("Authorization", `Bearer ${tokens().accessToken}`);
    expect(res.status).toBe(200);
    const cookie = String(res.headers["set-cookie"]);
    expect(cookie).toContain("refreshToken=;");
    expect(cookie).toContain("Path=/api/v1/auth/refresh");
    expect(cookie).toContain("Expires=Thu, 01 Jan 1970");
  });
});
