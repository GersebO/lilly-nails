import { Router } from "express";
import * as controller from "../controllers/bookingRequest";
import { bookingPublicLimiter } from "../middlewares/rateLimiter";
import { validateRequest } from "../middlewares/validateRequest";
import { createPublicBookingSchema } from "../schemas/bookingRequest";

const router = Router();

// Público: límite por IP antes de validar, para que los envíos inválidos también cuenten
router.post(
  "/createPublic",
  bookingPublicLimiter,
  validateRequest(createPublicBookingSchema),
  controller.createPublic,
);

export default router;
