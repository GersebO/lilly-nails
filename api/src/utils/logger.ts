// src/utils/logger.ts
import pino from "pino";
import config from "./config";

const isTest = config.nodeEnv === "test";

const logger = pino({
  level: isTest ? "silent" : config.isDev ? "debug" : "info",
  transport:
    config.isDev && !isTest
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
            ignore: "pid,hostname",
          },
        }
      : undefined,
  base: {
    service: config.apiName,
    env: config.nodeEnv,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
  },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.body.password",
      "*.password",
      "*.token",
      "*.refreshToken",
      "*.passwordHash",
    ],
    censor: "[REDACTED]",
  },
});

export default logger;
