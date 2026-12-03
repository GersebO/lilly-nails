// Crea la cuenta administradora o le cambia la contraseña (cierra sus sesiones).
// Uso: yarn db:seed-admin (pide los datos en la terminal; no quedan en archivos ni en el historial)
import bcrypt from "bcryptjs";
import { createInterface } from "readline";
import { Writable } from "stream";
import * as UserModel from "../models/user";
import { loginSchema } from "../schemas/auth";
import { SALT_ROUNDS } from "../services/auth";
import pool from "../utils/database";
import { NotFoundError } from "../utils/errors";

export const MIN_PASSWORD = 10;

export async function saveAdmin(rawEmail: string, password: string): Promise<"creada" | "actualizada"> {
  if ([...password].length < MIN_PASSWORD) {
    throw new Error(`La contraseña debe tener al menos ${MIN_PASSWORD} caracteres`);
  }
  // bcrypt solo considera los primeros 72 bytes
  if (Buffer.byteLength(password) > 72) throw new Error("La contraseña es demasiado larga");
  const { email } = loginSchema.parse({ email: rawEmail, password });

  let id: string | null = null;
  try {
    id = (await UserModel.getByEmail(email)).id;
  } catch (err) {
    if (!(err instanceof NotFoundError)) throw err;
  }

  await UserModel.upsert(id, email, "admin", await bcrypt.hash(password, SALT_ROUNDS), true);
  return id ? "actualizada" : "creada";
}

function ask(question: string, hidden = false): Promise<string> {
  let muted = false;
  const output = new Writable({
    write(chunk, _encoding, done) {
      if (!muted) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    muted = hidden;
  });
}

async function main(): Promise<void> {
  if (!process.stdin.isTTY) throw new Error("Ejecuta este comando en una terminal interactiva");
  const email = await ask("Correo de la administradora: ");
  const password = await ask(`Contraseña (mínimo ${MIN_PASSWORD} caracteres, no se muestra): `, true);
  if (password !== (await ask("Repite la contraseña: ", true))) {
    throw new Error("Las contraseñas no coinciden");
  }
  const result = await saveAdmin(email, password);
  process.stdout.write(`Cuenta ${result}.\n`);
}

if (require.main === module) {
  main()
    .catch((err) => {
      // Solo el mensaje: el error completo podría incluir lo escrito
      process.stderr.write(`No se pudo guardar la cuenta: ${err instanceof Error ? err.message : "error"}\n`);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
