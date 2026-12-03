import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as UserModel from "../../../src/models/user";
import { saveAdmin } from "../../../src/scripts/seedAdmin";
import { NotFoundError } from "../../../src/utils/errors";

vi.mock("../../../src/models/user");

describe("saveAdmin", () => {
  beforeEach(() => vi.resetAllMocks());

  it("crea la cuenta con la contraseña hasheada", async () => {
    vi.mocked(UserModel.getByEmail).mockRejectedValue(new NotFoundError());
    await expect(saveAdmin(" Ayline@Correo.CL ", "una-clave-larga")).resolves.toBe("creada");
    const [id, email, role, hash] = vi.mocked(UserModel.upsert).mock.calls[0];
    expect([id, email, role]).toEqual([null, "ayline@correo.cl", "admin"]);
    expect(await bcrypt.compare("una-clave-larga", hash!)).toBe(true);
  });

  it("actualiza la contraseña de una cuenta existente", async () => {
    vi.mocked(UserModel.getByEmail).mockResolvedValue({ id: "u1" } as never);
    await expect(saveAdmin("a@b.cl", "una-clave-larga")).resolves.toBe("actualizada");
    expect(vi.mocked(UserModel.upsert).mock.calls[0][0]).toBe("u1");
  });

  it.each(["corta", "ñ".repeat(40)])("rechaza una contraseña fuera de rango", async (password) => {
    await expect(saveAdmin("a@b.cl", password)).rejects.toThrow("contraseña");
    expect(UserModel.upsert).not.toHaveBeenCalled();
  });
});
