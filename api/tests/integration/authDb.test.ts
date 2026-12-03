// Contra PostgreSQL real y desechable (TEST_DB=1). Recorre el ciclo completo de la sesión.
import { afterAll, describe, expect, it } from "vitest";
import { saveAdmin } from "../../src/scripts/seedAdmin";
import * as AuthService from "../../src/services/auth";
import pool from "../../src/utils/database";
import { UnauthorizedError } from "../../src/utils/errors";
import { verifyAccessToken } from "../../src/utils/jwt";

describe.skipIf(process.env.TEST_DB !== "1")("sesión contra base real", () => {
  afterAll(async () => {
    await pool.end();
  });

  const email = `admin-${process.pid}@prueba.cl`;

  it("crear cuenta, entrar, rotar, detectar reuso, salir y limpiar", async () => {
    await expect(saveAdmin(email, "una-clave-larga")).resolves.toBe("creada");
    const first = await AuthService.login(email, "una-clave-larga");
    const second = await AuthService.refresh(first.refreshToken);

    // Reusar el primero cierra también el segundo
    await expect(AuthService.refresh(first.refreshToken)).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(AuthService.refresh(second.refreshToken)).rejects.toBeInstanceOf(UnauthorizedError);

    const third = await AuthService.login(email, "una-clave-larga");
    const payload = verifyAccessToken(third.accessToken);
    await AuthService.logout(payload);
    await expect(AuthService.isTokenRevoked(payload.jti!)).resolves.toBe(true);
    await expect(AuthService.refresh(third.refreshToken)).rejects.toBeInstanceOf(UnauthorizedError);

    await AuthService.cleanupExpiredTokens();
  }, 30000);

  it("cambiar la contraseña cierra las sesiones", async () => {
    const session = await AuthService.login(email, "una-clave-larga");
    await expect(saveAdmin(email, "otra-clave-larga")).resolves.toBe("actualizada");
    await expect(AuthService.refresh(session.refreshToken)).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(AuthService.login(email, "una-clave-larga")).rejects.toBeInstanceOf(UnauthorizedError);
  }, 30000);
});
