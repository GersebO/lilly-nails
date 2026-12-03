// src/interfaces/response.ts
//
// CONTRATO DE API — sincronizado con: src/utils/sendResponse.ts y app/src/store/interfaces/response.interface.ts
export interface FieldError {
  field: string;
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
  details?: FieldError[];
  requestId?: string;
}

// Roles disponibles en el sistema.
// FUENTE DE VERDAD: sincronizar con app/src/store/interfaces/response.interface.ts y app.users CHECK(role).
export type UserRole = "admin" | "editor" | "viewer";
