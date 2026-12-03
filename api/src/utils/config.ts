// src/utils/config.ts
import dotenv from "dotenv";

dotenv.config();

function requireEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Variable de entorno requerida no encontrada: ${key}`);
  }
  return value;
}

const config = {
  nodeEnv: requireEnv("NODE_ENV", "development"),
  apiName: requireEnv("API_NAME", "lilly-nails-api"),
  apiHost: requireEnv("API_HOST", "127.0.0.1"),
  apiPort: parseInt(requireEnv("API_PORT", "3031"), 10),
  apiVersion: requireEnv("API_VERSION", "v1"),
  trustProxy: parseInt(requireEnv("TRUST_PROXY", "1"), 10),
  isDev: process.env.NODE_ENV !== "production",

  db: {
    host: requireEnv("DB_HOST", "127.0.0.1"),
    port: parseInt(requireEnv("DB_PORT", "5432"), 10),
    name: requireEnv("DB_NAME", "lilly_nails"),
    user: requireEnv("DB_USER", "lilly_nails_user"),
    password: requireEnv("DB_PASSWORD"),
    poolMax: parseInt(requireEnv("DB_POOL_MAX", "20"), 10),
    ssl: requireEnv("DB_SSL", "false") === "true",
  },

  jwt: {
    accessSecret: requireEnv("JWT_ACCESS_SECRET"),
    refreshSecret: requireEnv("JWT_REFRESH_SECRET"),
    accessExpiration: requireEnv("JWT_ACCESS_EXPIRATION", "15m"),
    refreshExpiration: requireEnv("JWT_REFRESH_EXPIRATION", "7d"),
    issuer: requireEnv("JWT_ISSUER", "lilly-nails-api"),
  },

  corsAllowedOrigins: requireEnv(
    "CORS_ALLOWED_ORIGINS",
    "http://localhost:3030,http://127.0.0.1:3030",
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  rateLimit: {
    windowMs: parseInt(requireEnv("RATE_LIMIT_WINDOW_MS", "900000"), 10),
    maxRequests: parseInt(requireEnv("RATE_LIMIT_MAX_REQUESTS", "100"), 10),
  },

  uploadsDir: requireEnv("UPLOADS_DIR", "./uploads"),
} as const;

export default config;
