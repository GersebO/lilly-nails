// Contra PostgreSQL real y desechable (127.0.0.1:5436, ya migrado). Se activa con TEST_DB=1.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as BookingRequestModel from "../../src/models/bookingRequest";
import * as GalleryItemModel from "../../src/models/galleryItem";
import * as ServiceModel from "../../src/models/service";
import * as SettingModel from "../../src/models/setting";
import { seedData } from "../../src/scripts/seedData";
import pool from "../../src/utils/database";
import { ConflictError, ValidationError } from "../../src/utils/errors";

describe.skipIf(process.env.TEST_DB !== "1")("base de datos real", () => {
  beforeAll(async () => {
    await seedData();
  });

  afterAll(async () => {
    await pool.end();
  });

  it("carga 6 servicios y 8 trabajos en orden", async () => {
    const services = await ServiceModel.getPublic();
    expect(services.map((s) => [s.name, s.priceClp, s.priceType, s.featured])).toEqual([
      ["Esmaltado Permanente", 12000, "from", false],
      ["Softgel Tips Completos", 18000, "from", true],
      ["Polygel & Kapping", 20000, "from", false],
      ["Manicura Rusa / Combinada", 10000, "from", false],
      ["Nail Art a Mano Alzada", 1000, "from", false],
      ["Retiro Cuidadoso & Spa", 5000, "fixed", false],
    ]);
    expect(services[4].priceUnit).toBe("por uña");
    expect(services[0].features).toHaveLength(2);
    expect(await GalleryItemModel.getPublic()).toHaveLength(8);
  });

  it("la configuración pública no incluye claves privadas", async () => {
    const settings = await SettingModel.getPublic();
    expect(settings.whatsappPhone).toBe("56900000000");
    expect(settings.availability).toBe("available");
    expect(settings).not.toHaveProperty("catalogSeeded");
  });

  it("repetir el seed no duplica ni revierte cambios", async () => {
    const [first] = await ServiceModel.getPublic();
    await ServiceModel.upsert({ ...first, priceClp: 13000 });
    const phone = (await SettingModel.getAll()).find((s) => s.key === "whatsappPhone")!;
    await SettingModel.upsert({ id: phone.id, key: phone.key, value: "56911111111", isPublic: true });

    await seedData();

    const services = await ServiceModel.getPublic();
    expect(services).toHaveLength(6);
    expect(services[0].priceClp).toBe(13000);
    expect(await GalleryItemModel.getAll()).toHaveLength(8);
    expect((await SettingModel.getPublic()).whatsappPhone).toBe("56911111111");
  });

  it("la galería pública respeta el orden y omite lo no publicado", async () => {
    const [first, second] = await GalleryItemModel.getPublic();
    await GalleryItemModel.upsert({ ...first, sortOrder: 99 });
    await GalleryItemModel.upsert({ ...second, published: false });

    const titles = (await GalleryItemModel.getPublic()).map((item) => item.title);

    expect(titles).toHaveLength(7);
    expect(titles).not.toContain(second.title);
    expect(titles[0]).toBe("Frenchie Pink");
    expect(titles[titles.length - 1]).toBe(first.title);
  });

  it("guarda la solicitud como nueva, con copia del nombre y vacíos como null", async () => {
    const [service] = await ServiceModel.getPublic();
    const saved = await BookingRequestModel.createPublic({
      clientName: "Camila",
      serviceId: service.id,
      styleRef: "",
      preferredTime: "Sábado",
    });
    expect(saved).toMatchObject({
      status: "nueva",
      serviceName: service.name,
      styleRef: null,
      preferredTime: "Sábado",
    });
  });

  it("un servicio inactivo no se publica ni admite solicitudes", async () => {
    const services = await ServiceModel.getPublic();
    const last = services[services.length - 1];
    await ServiceModel.upsert({ ...last, active: false });

    expect(await ServiceModel.getPublic()).toHaveLength(services.length - 1);
    await expect(
      BookingRequestModel.createPublic({ clientName: "Camila", serviceId: last.id }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("un nombre de servicio repetido entra en conflicto sin importar mayúsculas", async () => {
    const [first] = await ServiceModel.getPublic();
    await expect(
      ServiceModel.upsert({ ...first, id: undefined, name: first.name.toUpperCase() }),
    ).rejects.toBeInstanceOf(ConflictError);
  });
});
