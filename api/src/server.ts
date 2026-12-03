// src/server.ts
import config from "./utils/config";
import logger from "./utils/logger";
import pool, { testConnection } from "./utils/database";
import app from "./app";
import * as AuthService from "./services/auth";

async function startServer(): Promise<void> {
  await testConnection();

  const server = app.listen(config.apiPort, config.apiHost, () => {
    logger.info(
      {
        host: config.apiHost,
        port: config.apiPort,
        env: config.nodeEnv,
        version: config.apiVersion,
      },
      `${config.apiName} iniciado correctamente`,
    );
  });

  // Limpieza de tokens vencidos al arrancar y una vez al día
  const cleanup = () =>
    AuthService.cleanupExpiredTokens().catch((err) => logger.error({ err }, "Falló la limpieza de tokens"));
  void cleanup();
  setInterval(cleanup, 24 * 60 * 60 * 1000).unref();

  const shutdown = async (signal: string) => {
    logger.info(`Señal ${signal} recibida. Cerrando servidor...`);

    server.close(async () => {
      logger.info("Servidor HTTP cerrado. Cerrando pool de BD...");

      try {
        await pool.end();
        logger.info("Pool de base de datos cerrado. Saliendo.");
      } catch (err) {
        logger.error({ err }, "Error al cerrar pool de base de datos");
      }

      process.exit(0);
    });

    setTimeout(() => {
      logger.error("Cierre forzado después de 30 segundos");
      process.exit(1);
    }, 30000);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  process.on("unhandledRejection", (reason) => {
    logger.fatal({ reason }, "Unhandled Rejection — cerrando proceso");
    process.exit(1);
  });

  process.on("uncaughtException", (error) => {
    logger.fatal({ error }, "Uncaught Exception — cerrando proceso");
    process.exit(1);
  });
}

startServer();
