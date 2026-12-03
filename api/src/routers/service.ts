import { Router } from "express";
import * as controller from "../controllers/service";
import { adminOnly } from "../middlewares/adminOnly";
import { validateRequest } from "../middlewares/validateRequest";
import { idParamSchema } from "../schemas/common";
import { upsertServiceSchema } from "../schemas/service";

const router = Router();

// Público: sin autenticación
router.get("/getPublic", controller.getPublic);

router.get("/getAll", adminOnly, controller.getAll);
router.post("/upsert", adminOnly, validateRequest(upsertServiceSchema), controller.upsert);
router.delete("/remove/:id", adminOnly, validateRequest(idParamSchema, "params"), controller.remove);

export default router;
