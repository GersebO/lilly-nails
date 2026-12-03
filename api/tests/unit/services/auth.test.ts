import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as UserModel from "../../../src/models/user";
import * as AuthService from "../../../src/services/auth";
import { ConflictError, NotFoundError, UnauthorizedError } from "../../../src/utils/errors";
import { generateTokenPair } from "../../../src/utils/jwt";

vi.mock("../../../src/models/user");

const user = { id: "u1", email: "a@b.cl", role: "admin" as const };
const withPassword = (isActive = true) => ({
  ...user, isActive, passwordHash: bcrypt.hashSync("clave-correcta", 4), createdAt: new Date(), updatedAt: null,
});
const refreshToken = () => generateTokenPair({ sub: user.id, email: user.email, role: user.role }).refreshToken;
const stored = (revokedAt: string | null = null) => ({ id: "t1", userId: user.id, expiresAt: "", revokedAt });

describe("AuthService", () => {
  beforeEach(() => vi.resetAllMocks());

  it("entrega tokens y guarda solo el hash del refresh", async () => {
    vi.mocked(UserModel.getByEmail).mockResolvedValue(withPassword());
    const tokens = await AuthService.login(user.email, "clave-correcta");
    expect(tokens.accessToken).toBeTruthy();
    const [, hash] = vi.mocked(UserModel.insertRefreshToken).mock.calls[0];
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it.each([
    ["contraseña incorrecta", () => vi.mocked(UserModel.getByEmail).mockResolvedValue(withPassword()), "otra"],
    ["cuenta inactiva", () => vi.mocked(UserModel.getByEmail).mockResolvedValue(withPassword(false)), "clave-correcta"],
    ["correo inexistente", () => vi.mocked(UserModel.getByEmail).mockRejectedValue(new NotFoundError()), "x"],
  ])("%s responde el mismo error genérico", async (_name, arrange, password) => {
    arrange();
    await expect(AuthService.login(user.email, password)).rejects.toEqual(
      new UnauthorizedError("Correo o contraseña incorrectos"),
    );
    expect(UserModel.insertRefreshToken).not.toHaveBeenCalled();
  });

  it("no convierte una caída de la base en credenciales inválidas", async () => {
    vi.mocked(UserModel.getByEmail).mockRejectedValue(new Error("sin BD"));
    await expect(AuthService.login(user.email, "x")).rejects.toThrow("sin BD");
  });

  it("rota el refresh token", async () => {
    vi.mocked(UserModel.getRefreshTokenByHash).mockResolvedValue(stored());
    vi.mocked(UserModel.getActiveById).mockResolvedValue(user);
    await AuthService.refresh(refreshToken());
    expect(UserModel.revokeRefreshToken).toHaveBeenCalledWith("t1");
    expect(UserModel.insertRefreshToken).toHaveBeenCalled();
  });

  it("reusar un token revocado cierra todas las sesiones", async () => {
    vi.mocked(UserModel.getRefreshTokenByHash).mockResolvedValue(stored("2026-01-01"));
    await expect(AuthService.refresh(refreshToken())).rejects.toBeInstanceOf(UnauthorizedError);
    expect(UserModel.revokeAllRefreshTokens).toHaveBeenCalledWith(user.id);
    expect(UserModel.insertRefreshToken).not.toHaveBeenCalled();
  });

  it("dos refresh simultáneos: el segundo recibe 401", async () => {
    vi.mocked(UserModel.getRefreshTokenByHash).mockResolvedValue(stored());
    vi.mocked(UserModel.revokeRefreshToken).mockRejectedValue(new ConflictError());
    await expect(AuthService.refresh(refreshToken())).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("rechaza un token ajeno al servicio", async () => {
    await expect(AuthService.refresh("no-es-un-token")).rejects.toBeInstanceOf(UnauthorizedError);
    expect(UserModel.getRefreshTokenByHash).not.toHaveBeenCalled();
  });

  it("al salir revoca el access token y las sesiones", async () => {
    await AuthService.logout({ sub: user.id, email: user.email, role: "admin", jti: "j1", exp: 2000000000 });
    expect(UserModel.blacklistToken).toHaveBeenCalledWith("j1", user.id, new Date(2000000000 * 1000));
    expect(UserModel.revokeAllRefreshTokens).toHaveBeenCalledWith(user.id);
  });
});
