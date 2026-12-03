import { Router } from "express";
import * as controller from "../controllers/service";

const router = Router();

// Público: sin autenticación
router.get("/getPublic", controller.getPublic);

export default router;
