// src/utils/database.ts
import pg from "pg";
import config from "./config";
import logger from "./logger";
import { mapDbError } from "./dbError";

const { Pool } = pg;

const pool = new Pool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.name,
  user: config.db.user,
  password: config.db.password,
  max: config.db.poolMax,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  keepAlive: true,
  options: "-c timezone=America/Santiago",
  ssl: config.db.ssl ? { rejectUnauthorized: false } : undefined,
});

pool.on("connect", () => {
  logger.debug("Nueva conexión al pool de base de datos");
});

pool.on("error", (err) => {
  logger.error({ err }, "Error inesperado en cliente PostgreSQL inactivo");
});

export async function testConnection(): Promise<void> {
  let client;
  try {
    client = await pool.connect();
    await client.query("SELECT NOW()");
    logger.info("Conexión a base de datos verificada correctamente");
  } catch (err) {
    logger.fatal({ err }, "No se pudo conectar a la base de datos");
    process.exit(1);
  } finally {
    client?.release();
  }
}

export async function dbQuery<T>(
  text: string,
  params: unknown[] = [],
): Promise<T> {
  try {
    const result = await pool.query(text, params);
    return result.rows[0].data as T;
  } catch (err) {
    throw mapDbError(err);
  }
}

export default pool;
