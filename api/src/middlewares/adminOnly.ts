import { authenticate, authorize } from "./auth";

/** Rutas del panel: con sesión y solo la administradora. */
export const adminOnly = [authenticate, authorize("admin")];
