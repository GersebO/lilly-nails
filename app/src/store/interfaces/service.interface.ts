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
