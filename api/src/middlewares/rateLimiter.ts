// src/middlewares/rateLimiter.ts
import rateLimit from "express-rate-limit";
import config from "../utils/config";
import { rateLimitKey } from "../utils/rateLimitKey";

export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: "Demasiadas peticiones. Intente nuevamente más tarde.",
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => rateLimitKey(req.ip),
  message: {
    success: false,
    data: null,
    error: "Demasiados intentos de autenticación. Intente en 15 minutos.",
  },
  skipSuccessfulRequests: true,
});

export const bookingPublicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => rateLimitKey(req.ip),
  message: {
    success: false,
    data: null,
    error: "Enviaste varias solicitudes seguidas. Intenta en unos minutos.",
  },
});
