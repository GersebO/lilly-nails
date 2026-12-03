import { Router } from "express";
import * as controller from "../controllers/setting";
import { adminOnly } from "../middlewares/adminOnly";
import { uploadPhoto } from "../middlewares/uploadPhoto";
import { validateRequest } from "../middlewares/validateRequest";
import { upsertSettingSchema } from "../schemas/setting";

const router = Router();

// Público: sin autenticación
router.get("/getPublic", controller.getPublic);

router.get("/getAll", adminOnly, controller.getAll);
router.post("/upsert", adminOnly, validateRequest(upsertSettingSchema), controller.upsert);

router.post("/uploadProfilePhoto", adminOnly, uploadPhoto, controller.uploadProfilePhoto);
router.delete("/removeProfilePhoto", adminOnly, controller.removeProfilePhoto);

export default router;
