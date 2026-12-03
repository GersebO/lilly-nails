import { beforeEach, describe, expect, it, vi } from "vitest";
import * as SettingModel from "../../../src/models/setting";
import { setWhatsapp } from "../../../src/scripts/setWhatsapp";

vi.mock("../../../src/models/setting");

describe("setWhatsapp", () => {
  beforeEach(() => vi.clearAllMocks());

  it("actualiza el número conservando el id", async () => {
    const id = "6f1c2c1e-0d6f-4a52-9a2e-0d1f1a2b3c4d";
    vi.mocked(SettingModel.getAll).mockResolvedValue([{ id, key: "whatsappPhone" } as never]);

    await setWhatsapp("56911111111");

    expect(SettingModel.upsert).toHaveBeenCalledWith({ id, key: "whatsappPhone", value: "56911111111", isPublic: true });
  });

  it("rechaza un número con otro formato", async () => {
    await expect(setWhatsapp("+56 9 1111")).rejects.toThrow("569XXXXXXXX");
    expect(SettingModel.upsert).not.toHaveBeenCalled();
  });
});
