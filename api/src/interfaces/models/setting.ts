// Claves exactas del jsonb de app.setting_build
export interface Setting {
  id: string;
  key: string;
  value: unknown;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date | null;
}

/** Objeto { clave: valor } con la configuración pública. */
export type PublicSettings = Record<string, unknown>;
