import { beforeEach, describe, expect, it, vi } from "vitest";
import * as ServiceModel from "../../../src/models/service";
import * as ServiceService from "../../../src/services/service";

vi.mock("../../../src/models/service");

describe("ServiceService.getPublic", () => {
  beforeEach(() => vi.resetAllMocks());

  it("entrega lo que retorna el model", async () => {
    vi.mocked(ServiceModel.getPublic).mockResolvedValue([]);
    await expect(ServiceService.getPublic()).resolves.toEqual([]);
  });

  it("propaga los errores del model", async () => {
    vi.mocked(ServiceModel.getPublic).mockRejectedValue(new Error("sin BD"));
    await expect(ServiceService.getPublic()).rejects.toThrow("sin BD");
  });
});
