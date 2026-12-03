import { beforeEach, describe, expect, it, vi } from "vitest";
import * as SettingModel from "../../../src/models/setting";
import * as SettingService from "../../../src/services/setting";

vi.mock("../../../src/models/setting");

describe("SettingService.getPublic", () => {
  beforeEach(() => vi.resetAllMocks());

  it("entrega lo que retorna el model", async () => {
    vi.mocked(SettingModel.getPublic).mockResolvedValue({});
    await expect(SettingService.getPublic()).resolves.toEqual({});
  });

  it("propaga los errores del model", async () => {
    vi.mocked(SettingModel.getPublic).mockRejectedValue(new Error("sin BD"));
    await expect(SettingService.getPublic()).rejects.toThrow("sin BD");
  });
});
