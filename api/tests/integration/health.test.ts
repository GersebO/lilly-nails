import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";

const { mockConnect } = vi.hoisted(() => ({
  mockConnect: vi.fn(),
}));

vi.mock("../../src/utils/database", () => ({
  default: { connect: mockConnect },
  dbQuery: vi.fn(),
  testConnection: vi.fn(),
}));

import app from "../../src/app";

describe("GET /health", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("responde 200 cuando la BD está conectada", async () => {
    const release = vi.fn();
    mockConnect.mockResolvedValue({
      query: vi.fn().mockResolvedValue({ rows: [{ "?column?": 1 }] }),
      release,
    });

    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.db).toBe("connected");
    expect(release).toHaveBeenCalledOnce();
  });

  it("responde 503 cuando la BD no responde", async () => {
    mockConnect.mockRejectedValue(new Error("ECONNREFUSED"));

    const res = await request(app).get("/health");

    expect(res.status).toBe(503);
    expect(res.body.status).toBe("error");
    expect(res.body.db).toBe("disconnected");
  });
});
