import { Router } from "express";
import * as controller from "../controllers/galleryItem";
import { adminOnly } from "../middlewares/adminOnly";
import { uploadPhoto } from "../middlewares/uploadPhoto";
import { validateRequest } from "../middlewares/validateRequest";
import { idParamSchema } from "../schemas/common";
import { editGalleryItemSchema, uploadGalleryItemSchema } from "../schemas/galleryItem";

const router = Router();

// Público: sin autenticación
router.get("/getPublic", controller.getPublic);

router.get("/getAll", adminOnly, controller.getAll);
router.post("/upsert", adminOnly, validateRequest(editGalleryItemSchema), controller.edit);
// La sesión se comprueba antes de leer el archivo
router.post("/upload", adminOnly, uploadPhoto, validateRequest(uploadGalleryItemSchema), controller.upload);
router.delete("/remove/:id", adminOnly, validateRequest(idParamSchema, "params"), controller.remove);

export default router;
