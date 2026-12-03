// src/utils/imageProcessor.ts
// Toda foto subida se valida por su contenido real y se vuelve a generar: así no se publica
// nada de lo que traía el archivo original (ubicación GPS, datos del teléfono, contenido extra).
import { randomUUID } from "crypto";
import { mkdir, unlink } from "fs/promises";
import path from "path";
import { Worker } from "worker_threads";
import sharp from "sharp";
import config from "./config";
import { ValidationError } from "./errors";
import logger from "./logger";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_PIXELS = 50_000_000;
export const PUBLIC_PREFIX = "/uploads/";

const BAD_FILE = "El archivo no es una foto válida. Usa JPG, PNG, WebP o HEIC";
const TOO_BIG = "La foto tiene demasiada resolución";
const SIZES = { image: 1200, thumb: 480 } as const;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const HEIC_BRANDS = ["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1"];

export type ImageKind = "jpeg" | "png" | "webp" | "heic";

export interface StoredImage {
  imagePath: string;
  thumbPath: string;
}

/** Tipo según los primeros bytes; el nombre y el tipo declarados por el navegador no cuentan. */
export function detectKind(buffer: Buffer): ImageKind | null {
  const ascii = (start: number, end: number) => buffer.toString("latin1", start, end);
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpeg";
  if (buffer.subarray(0, 8).equals(PNG_SIGNATURE)) return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(4, 8) === "ftyp" && HEIC_BRANDS.includes(ascii(8, 12))) return "heic";
  return null;
}

// Las fotos de iPhone se decodifican en otro hilo: tarda segundos y así la API sigue
// respondiendo; al terminar el hilo, su memoria se libera.
const HEIC_WORKER = `
const { parentPort, workerData } = require("worker_threads");
const decode = require(workerData.library);
(async () => {
  const images = await decode.all({ buffer: workerData.buffer });
  const { width, height } = images[0];
  if (width * height > workerData.maxPixels) return parentPort.postMessage({ tooBig: true });
  const { data } = await images[0].decode();
  images.dispose();
  parentPort.postMessage({ width, height, data }, [data.buffer]);
})().catch((error) => { throw error; });
`;

interface RawImage {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

function decodeHeic(buffer: Buffer): Promise<RawImage> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(HEIC_WORKER, {
      eval: true,
      workerData: { library: require.resolve("heic-decode"), buffer, maxPixels: MAX_PIXELS },
    });
    const timer = setTimeout(() => void worker.terminate(), 30_000);
    worker.once("message", (message: RawImage & { tooBig?: boolean }) => {
      if (message.tooBig) reject(new ValidationError(TOO_BIG));
      else resolve(message);
      void worker.terminate();
    });
    worker.once("error", reject);
    worker.once("exit", () => {
      clearTimeout(timer);
      reject(new Error("La decodificación terminó sin resultado"));
    });
  });
}

async function openImage(buffer: Buffer, kind: ImageKind): Promise<() => sharp.Sharp> {
  if (kind === "heic") {
    // libheif ya entrega la foto derecha
    const { width, height, data } = await decodeHeic(buffer);
    return () => sharp(Buffer.from(data.buffer), { raw: { width, height, channels: 4 } });
  }
  const { width = 0, height = 0 } = await sharp(buffer, { limitInputPixels: false }).metadata();
  if (width * height > MAX_PIXELS) throw new ValidationError(TOO_BIG);
  return () => sharp(buffer, { limitInputPixels: MAX_PIXELS, failOn: "error" }).rotate();
}

async function generate(buffer: Buffer): Promise<StoredImage> {
  const kind = detectKind(buffer);
  if (!kind) throw new ValidationError(BAD_FILE);

  const id = randomUUID();
  const names = { image: `${id}-${SIZES.image}.webp`, thumb: `${id}-${SIZES.thumb}.webp` };
  const stored = { imagePath: PUBLIC_PREFIX + names.image, thumbPath: PUBLIC_PREFIX + names.thumb };
  await mkdir(config.uploadsDir, { recursive: true });

  try {
    const open = await openImage(buffer, kind);
    for (const size of ["image", "thumb"] as const) {
      // sharp no copia metadatos salvo que se pida
      await open()
        .resize({ width: SIZES[size], height: SIZES[size], fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(path.join(config.uploadsDir, names[size]));
    }
    return stored;
  } catch (err) {
    await removeImages(stored.imagePath, stored.thumbPath);
    if (err instanceof ValidationError) throw err;
    logger.warn({ reason: (err as Error).message, kind }, "Foto rechazada al procesarla");
    throw new ValidationError(BAD_FILE);
  }
}

let queue: Promise<unknown> = Promise.resolve();

/** Una foto a la vez: el procesamiento usa bastante memoria. */
export function storeImage(buffer: Buffer): Promise<StoredImage> {
  const result = queue.then(() => generate(buffer));
  queue = result.catch(() => undefined);
  return result;
}

/** Borra archivos generados aquí; ignora cualquier otra ruta. */
export async function removeImages(...paths: (string | null | undefined)[]): Promise<void> {
  for (const publicPath of paths) {
    const name = publicPath?.match(/^\/uploads\/([0-9a-f-]{36}-(?:480|1200)\.webp)$/)?.[1];
    if (!name) continue;
    await unlink(path.join(config.uploadsDir, name)).catch((err: NodeJS.ErrnoException) => {
      if (err.code !== "ENOENT") logger.warn({ err, name }, "No se pudo borrar una foto");
    });
  }
}
