// Sincronizar con: api/src/interfaces/models/service.ts
export interface IService {
  id: string
  name: string
  description: string
  features: string[]
  priceClp: number
  priceType: 'from' | 'fixed'
  priceUnit: string | null
  icon: string
  featured: boolean
  active: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string | null
}

// Sincronizar con: api/src/schemas/service.ts
export type IServiceUpsertPayload = Pick<IService, 'name' | 'description' | 'features' | 'priceClp' | 'priceType' | 'priceUnit' | 'icon' | 'featured' | 'active' | 'sortOrder'> & {
  id?: string
}
