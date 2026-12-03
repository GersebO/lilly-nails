import express from "express";
import config from "../utils/config";

/**
 * Fotos públicas. Los nombres son aleatorios y no se reutilizan: se pueden guardar en caché.
 * "same-site" permite que el sitio (otro subdominio) las muestre; el resto de la API sigue
 * en "same-origin".
 */
export const uploadsStatic = express.static(config.uploadsDir, {
  index: false,
  redirect: false,
  dotfiles: "ignore",
  immutable: true,
  maxAge: "365d",
  setHeaders: (res) => res.setHeader("Cross-Origin-Resource-Policy", "same-site"),
});
