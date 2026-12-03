import { Router } from "express";
import * as controller from "../controllers/bookingRequest";
import { adminOnly } from "../middlewares/adminOnly";
import { bookingPublicLimiter } from "../middlewares/rateLimiter";
import { validateRequest } from "../middlewares/validateRequest";
import { bookingFilterSchema, createPublicBookingSchema, upsertBookingSchema } from "../schemas/bookingRequest";
import { idParamSchema } from "../schemas/common";

const router = Router();

// Público: límite por IP antes de validar, para que los envíos inválidos también cuenten
router.post(
  "/createPublic",
  bookingPublicLimiter,
  validateRequest(createPublicBookingSchema),
  controller.createPublic,
);

router.get("/getAll", adminOnly, controller.getAll);
router.get("/getByFields", adminOnly, validateRequest(bookingFilterSchema, "query"), controller.getByFields);
router.post("/upsert", adminOnly, validateRequest(upsertBookingSchema), controller.upsert);
router.delete("/remove/:id", adminOnly, validateRequest(idParamSchema, "params"), controller.remove);

export default router;
