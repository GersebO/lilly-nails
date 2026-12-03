// Fotos: contenido real, metadatos, tamaños, permisos y publicación.
// La carpeta es temporal: nunca api/uploads, donde están las fotos publicadas.
import { existsSync, readdirSync, rmSync } from "fs";
import path from "path";
import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const { mockDbQuery, DIR } = vi.hoisted(() => {
  const dir = `/tmp/lilly-test-uploads-${process.pid}`;
  process.env.UPLOADS_DIR = dir;
  return { mockDbQuery: vi.fn(), DIR: dir };
});

vi.mock("../../src/utils/database", () => ({
  default: { connect: vi.fn() },
  dbQuery: mockDbQuery,
  testConnection: vi.fn(),
}));

import app from "../../src/app";
import config from "../../src/utils/config";
import { detectKind, removeImages, storeImage } from "../../src/utils/imageProcessor";
import { generateTokenPair } from "../../src/utils/jwt";

const ID = "7b0f6f0e-3c0e-4c43-9a55-1f1d7f6f2b10";
const bearer = `Bearer ${generateTokenPair({ sub: ID, email: "a@b.cl", role: "admin" }).accessToken}`;
const file = (publicPath: string) => path.join(DIR, path.basename(publicPath));
const files = () => (existsSync(DIR) ? readdirSync(DIR) : []);

/** Foto apaisada que el teléfono marcó como girada, con ubicación y modelo. */
const phonePhoto = () =>
  sharp({ create: { width: 1600, height: 800, channels: 3, background: "#d94f87" } })
    .withExif({
      IFD0: { Model: "Telefono de prueba" },
      IFD3: { GPSLatitudeRef: "S", GPSLatitude: "33/1 29/1 0/1" },
    })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer();

const upload = (url: string, content: Buffer, fields: Record<string, string> = {}) => {
  const req = request(app).post(url).set("Authorization", bearer);
  for (const [key, value] of Object.entries(fields)) req.field(key, value);
  return req.attach("photo", content, { filename: "foto.jpg", contentType: "image/jpeg" });
};

describe("fotos", () => {
  beforeEach(() => {
    expect(config.uploadsDir).toBe(DIR);
    rmSync(DIR, { recursive: true, force: true });
    mockDbQuery.mockReset();
    mockDbQuery.mockImplementation(async (sql: string, params: unknown[]) => {
      if (sql.includes("blacklist_exists")) return { blacklisted: false };
      if (sql.includes("setting_get_all")) return [];
      if (sql.includes("setting_upsert")) return { key: params[1], value: JSON.parse(params[2] as string) };
      return { id: ID, imagePath: params?.[4] ?? null, thumbPath: params?.[5] ?? null };
    });
  });
  afterAll(() => rmSync(DIR, { recursive: true, force: true }));

  it("endereza la foto, borra ubicación y metadatos, y genera 1200 y 480 en WebP", async () => {
    const original = await phonePhoto();
    const before = await sharp(original).metadata();
    expect(before.exif).toBeDefined();
    expect(before.orientation).toBe(6);
    const stored = await storeImage(original);
    for (const [publicPath, longSide] of [[stored.imagePath, 1200], [stored.thumbPath, 480]] as const) {
      const meta = await sharp(file(publicPath)).metadata();
      expect(meta).toMatchObject({ format: "webp", height: longSide, width: longSide / 2 });
      expect(meta.exif).toBeUndefined();
      expect(meta.xmp).toBeUndefined();
      expect(meta.orientation).toBeUndefined();
    }
  });

  it.each([
    ["un texto disfrazado de foto", Buffer.from("<script>alert(1)</script>")],
    ["un SVG", Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>')],
    ["un JPG cortado", Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0, 0])],
    ["un HEIC falso", Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypheic"), Buffer.alloc(40)])],
  ])("rechaza %s sin dejar archivos", async (_name, content) => {
    await expect(storeImage(content)).rejects.toThrow("no es una foto válida");
    expect(files()).toEqual([]);
  });

  it("rechaza una imagen con demasiados píxeles", async () => {
    const huge = await sharp({ create: { width: 8000, height: 7000, channels: 3, background: "#fff" } }).png().toBuffer();
    await expect(storeImage(huge)).rejects.toThrow("demasiada resolución");
  }, 30000);

  it("reconoce HEIC por su contenido", () => {
    expect(detectKind(Buffer.from("\0\0\0\x18ftypmif1\0\0\0\0", "latin1"))).toBe("heic");
  });

  it("solo borra archivos generados por la aplicación", async () => {
    const stored = await storeImage(await phonePhoto());
    await removeImages("/uploads/../tests/setup.ts", "/etc/hostname", null);
    expect(files()).toHaveLength(2);
    await removeImages(stored.imagePath, stored.thumbPath);
    expect(files()).toEqual([]);
  });

  it.each(["/api/v1/gallery/upload", "/api/v1/settings/uploadProfilePhoto"])("%s sin sesión responde 401", async (url) => {
    expect((await request(app).post(url)).status).toBe(401);
    expect(files()).toEqual([]);
  });

  it("sube un trabajo nuevo y la foto se puede ver desde el sitio", async () => {
    const res = await upload("/api/v1/gallery/upload", await phonePhoto(), { title: "Flores", published: "false" });
    expect(res.status).toBe(201);
    const params = mockDbQuery.mock.calls.at(-1)![1];
    expect(params[1]).toBe("Flores");
    expect(params[8]).toBe(false);
    const photo = await request(app).get(res.body.data.thumbPath);
    expect(photo.status).toBe(200);
    expect(photo.headers["content-type"]).toBe("image/webp");
    expect(photo.headers["cross-origin-resource-policy"]).toBe("same-site");
    expect((await request(app).get("/no-existe")).headers["cross-origin-resource-policy"]).toBe("same-origin");
  });

  it("no acepta rutas de archivo enviadas por el cliente", async () => {
    const res = await upload("/api/v1/gallery/upload", await phonePhoto(), { title: "x", imagePath: "/etc/hostname" });
    expect(res.status).toBe(400);
    const edit = await request(app).post("/api/v1/gallery/upsert").set("Authorization", bearer)
      .send({ id: ID, title: "x", thumbPath: "https://otro.sitio/x" });
    expect(edit.status).toBe(400);
    expect(files()).toEqual([]);
  });

  it("rechaza más de 10 MB con 413", async () => {
    const res = await upload("/api/v1/gallery/upload", Buffer.alloc(10 * 1024 * 1024 + 1), { title: "x" });
    expect(res.status).toBe(413);
    expect(res.body.error).toBe("La foto supera los 10 MB");
  });

  it("si la base falla, no quedan archivos sueltos", async () => {
    mockDbQuery.mockImplementation(async (sql: string) => {
      if (sql.includes("blacklist_exists")) return { blacklisted: false };
      throw new Error("caída");
    });
    expect((await upload("/api/v1/gallery/upload", await phonePhoto(), { title: "x" })).status).toBe(500);
    expect(files()).toEqual([]);
  });

  it("la foto de perfil guarda solo la versión pequeña", async () => {
    const res = await upload("/api/v1/settings/uploadProfilePhoto", await phonePhoto());
    expect(res.status).toBe(200);
    expect(res.body.data.value).toMatch(/^\/uploads\/.+-480\.webp$/);
    expect(files()).toEqual([path.basename(res.body.data.value)]);
  });
});
