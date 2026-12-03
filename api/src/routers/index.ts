// src/routers/index.ts
// Registro central de rutas bajo /api/v1.
import { Router } from "express";
import bookingRequestRouter from "./bookingRequest";
import galleryItemRouter from "./galleryItem";
import serviceRouter from "./service";
import settingRouter from "./setting";

const router = Router();

router.use("/bookings", bookingRequestRouter);
router.use("/gallery", galleryItemRouter);
router.use("/services", serviceRouter);
router.use("/settings", settingRouter);

export default router;
