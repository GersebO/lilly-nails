import { Router } from "express";
import * as controller from "../controllers/setting";
import { adminOnly } from "../middlewares/adminOnly";
import { validateRequest } from "../middlewares/validateRequest";
import { upsertSettingSchema } from "../schemas/setting";

const router = Router();

// Público: sin autenticación
router.get("/getPublic", controller.getPublic);

router.get("/getAll", adminOnly, controller.getAll);
router.post("/upsert", adminOnly, validateRequest(upsertSettingSchema), controller.upsert);

export default router;
