import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { authorize } from "../../../src/middlewares/auth";
import type { UserRole } from "../../../src/interfaces/response";

function run(role?: UserRole) {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
  const next = vi.fn();
  const req = { user: role ? { sub: "u", email: "a@b.cl", role } : undefined };
  authorize("admin")(req as unknown as Request, res as unknown as Response, next as NextFunction);
  return { res, next };
}

describe("authorize", () => {
  it("sin usuario responde 401", () => {
    const { res, next } = run();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it.each(["viewer", "editor"] as const)("el rol %s responde 403", (role) => {
    const { res, next } = run(role);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("la administradora pasa", () => {
    expect(run("admin").next).toHaveBeenCalledWith();
  });
});
