// src/store/interfaces/response.interface.ts
//
// CONTRATO DE API — sincronizado con: api/src/interfaces/response.ts
export interface IFieldError {
  field: string
  message: string
}

export interface IDataResponse<T = unknown> {
  success: boolean
  data: T | null
  error: string | null
  details?: IFieldError[]
  requestId?: string
}

// Roles disponibles en el sistema.
// SINCRONIZAR con: api/src/interfaces/response.ts → UserRole y app.users CHECK(role)
export type UserRole = 'admin' | 'editor' | 'viewer'
