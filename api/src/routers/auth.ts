// No hay registro público: la cuenta se crea con `yarn db:seed-admin`.
import { Router } from "express";
import * as controller from "../controllers/auth";
import { authenticate } from "../middlewares/auth";
import { authLimiter } from "../middlewares/rateLimiter";
import { validateRequest } from "../middlewares/validateRequest";
import { loginSchema } from "../schemas/auth";

const router = Router();

router.post("/login", authLimiter, validateRequest(loginSchema), controller.login);
router.post("/refresh", controller.refresh);
router.post("/logout", authenticate, controller.logout);
router.get("/me", authenticate, controller.me);

export default router;
