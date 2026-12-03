// src/app.ts
import express from "express";
import cookieParser from "cookie-parser";
import hpp from "hpp";
import config from "./utils/config";
import { securityHeaders } from "./middlewares/securityHeaders";
import { uploadsStatic } from "./middlewares/uploadsStatic";
import { corsMiddleware } from "./middlewares/cors";
import { generalLimiter } from "./middlewares/rateLimiter";
import { requestLogger } from "./middlewares/requestLogger";
import { errorHandler } from "./middlewares/errorHandler";
import { notFoundHandler } from "./middlewares/notFoundHandler";
import pool from "./utils/database";
import router from "./routers";

const app = express();

app.set("trust proxy", config.trustProxy);

app.use(securityHeaders);
// Antes del límite general: una visita carga muchas fotos
app.use("/uploads", uploadsStatic);
app.use(corsMiddleware);
app.use(generalLimiter);
app.use(hpp());

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(cookieParser());

app.use(requestLogger);

app.get("/health", async (_req, res) => {
  let client;
  try {
    client = await pool.connect();
    await client.query("SELECT 1");

    res.status(200).json({
      status: "ok",
      service: config.apiName,
      version: config.apiVersion,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      db: "connected",
    });
  } catch {
    res.status(503).json({
      status: "error",
      service: config.apiName,
      timestamp: new Date().toISOString(),
      db: "disconnected",
    });
  } finally {
    client?.release();
  }
});

app.use(`/api/${config.apiVersion}`, router);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
