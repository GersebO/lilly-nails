// Galería y foto de perfil desde el panel: permisos y qué pasa con los archivos publicados.
// La carpeta es temporal: nunca api/uploads, donde están las fotos publicadas.
import { existsSync, readdirSync, readFileSync, rmSync } from "fs";
import path from "path";
import sharp from "sharp";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const { mockDbQuery, mockWarn, DIR } = vi.hoisted(() => {
  const dir = `/tmp/lilly-test-gallery-${process.pid}`;
  process.env.UPLOADS_DIR = dir;
  return { mockDbQuery: vi.fn(), mockWarn: vi.fn(), DIR: dir };
});

vi.mock("../../src/utils/database", () => ({
  default: { connect: vi.fn() },
  dbQuery: mockDbQuery,
  testConnection: vi.fn(),
}));
vi.mock("../../src/utils/logger", () => ({
  default: { info: vi.fn(), warn: mockWarn, error: vi.fn(), fatal: vi.fn(), debug: vi.fn() },
}));

import app from "../../src/app";
import config from "../../src/utils/config";
import { storeImage } from "../../src/utils/imageProcessor";
import { generateTokenPair } from "../../src/utils/jwt";
import type { UserRole } from "../../src/interfaces/response";

const ID = "7b0f6f0e-3c0e-4c43-9a55-1f1d7f6f2b10";
const bearer = (role: UserRole) => `Bearer ${generateTokenPair({ sub: ID, email: "a@b.cl", role }).accessToken}`;
const files = () => (existsSync(DIR) ? readdirSync(DIR).sort() : []);
const names = (...paths: string[]) => paths.map((p) => path.basename(p)).sort();

const PRIVATE = [
  ["get", "/api/v1/gallery/getAll"],
  ["post", "/api/v1/gallery/upsert"],
  ["post", "/api/v1/gallery/upload"],
  ["delete", `/api/v1/gallery/remove/${ID}`],
  ["post", "/api/v1/settings/uploadProfilePhoto"],
  ["delete", "/api/v1/settings/removeProfilePhoto"],
] as const;

// Base simulada: un trabajo y la clave de la foto de perfil
let item: Record<string, unknown>;
let profile: unknown;

function fakeDb(sql: string, params: unknown[] = []) {
  if (sql.includes("blacklist_exists")) return { blacklisted: false };
  if (sql.includes("gallery_item_get_by_id")) return { ...item };
  if (sql.includes("gallery_item_upsert")) {
    const [, title, subtitle, description, imagePath, thumbPath, emoji, gradientKey, published, sortOrder] = params;
    item = { id: ID, title, subtitle, description, imagePath, thumbPath, emoji, gradientKey, published, sortOrder };
    return { ...item };
  }
  if (sql.includes("setting_get_all")) return [{ id: ID, key: "profileImagePath", value: profile, isPublic: true }];
  if (sql.includes("setting_upsert")) {
    profile = JSON.parse(params[2] as string);
    return { id: ID, key: params[1], value: profile };
  }
  return [];
}

const photo = () => sharp({ create: { width: 900, height: 600, channels: 3, background: "#c2185b" } }).jpeg().toBuffer();
const admin = (method: "post" | "delete", url: string) => request(app)[method](url).set("Authorization", bearer("admin"));

describe("galería y foto de perfil desde el panel", () => {
  beforeEach(() => {
    expect(config.uploadsDir).toBe(DIR);
    rmSync(DIR, { recursive: true, force: true });
    mockWarn.mockClear();
    mockDbQuery.mockReset();
    mockDbQuery.mockImplementation(async (sql: string, params: unknown[]) => fakeDb(sql, params));
    item = {
      id: ID, title: "Flores", subtitle: "", description: "", imagePath: null, thumbPath: null,
      emoji: "🌸", gradientKey: "mint", published: true, sortOrder: 1,
    };
    profile = null;
  });
  afterAll(() => rmSync(DIR, { recursive: true, force: true }));

  it.each(PRIVATE)("%s %s sin sesión responde 401", async (method, url) => {
    expect((await request(app)[method](url)).status).toBe(401);
    expect(mockDbQuery).not.toHaveBeenCalled();
  });

  it.each(PRIVATE)("%s %s con otro rol responde 403", async (method, url) => {
    expect((await request(app)[method](url).set("Authorization", bearer("viewer"))).status).toBe(403);
    expect(mockDbQuery.mock.calls.filter(([sql]) => !String(sql).includes("blacklist"))).toHaveLength(0);
  });

  it("editar conserva la foto y el diseño de respaldo", async () => {
    item = { ...item, imagePath: "/uploads/a.webp", thumbPath: "/uploads/b.webp" };
    const res = await admin("post", "/api/v1/gallery/upsert").send({ id: ID, title: "Otro", published: false });
    expect(res.status).toBe(200);
    expect(item).toMatchObject({
      title: "Otro", published: false, imagePath: "/uploads/a.webp", thumbPath: "/uploads/b.webp",
      emoji: "🌸", gradientKey: "mint",
    });
  });

  it("reemplazar la foto borra la anterior y borrar el trabajo borra la suya", async () => {
    const send = async () => admin("post", "/api/v1/gallery/upload").field("id", ID).field("title", "Flores")
      .attach("photo", await photo(), "a.jpg");
    const first = (await send()).body.data;
    expect(files()).toEqual(names(first.imagePath, first.thumbPath));
    const second = (await send()).body.data;
    expect(files()).toEqual(names(second.imagePath, second.thumbPath));
    expect(item).toMatchObject({ emoji: "🌸", gradientKey: "mint" });

    expect((await admin("delete", `/api/v1/gallery/remove/${ID}`)).status).toBe(200);
    expect(files()).toEqual([]);
  });

  it("cambiar y quitar la foto de perfil borra el archivo publicado", async () => {
    const send = async () => admin("post", "/api/v1/settings/uploadProfilePhoto").attach("photo", await photo(), "a.jpg");
    const first = (await send()).body.data.value;
    const second = (await send()).body.data.value;
    expect(second).not.toBe(first);
    expect(files()).toEqual(names(second));
    expect((await admin("delete", "/api/v1/settings/removeProfilePhoto")).body.data.value).toBeNull();
    expect(files()).toEqual([]);
  });

  it("el decodificador de iPhone se carga en su hilo y rechaza un HEIC dañado", async () => {
    const fake = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypheic"), Buffer.alloc(40)]);
    await expect(storeImage(fake)).rejects.toThrow("no es una foto válida");
    // El motivo viene del decodificador, no de un hilo que no pudo arrancar
    expect(mockWarn.mock.calls[0][0].reason).toMatch(/HEI[CF]/);
  });

  // Con una foto HEIC real: HEIC_SAMPLE=/ruta/foto.heic yarn test
  it.skipIf(!process.env.HEIC_SAMPLE)("convierte una foto HEIC real a WebP sin metadatos", async () => {
    const stored = await storeImage(readFileSync(process.env.HEIC_SAMPLE!));
    const meta = await sharp(path.join(DIR, path.basename(stored.imagePath))).metadata();
    expect(meta.format).toBe("webp");
    expect(Math.max(meta.width!, meta.height!)).toBeLessThanOrEqual(1200);
    expect(meta.exif).toBeUndefined();
  }, 60000);
});
