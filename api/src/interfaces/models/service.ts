// Claves exactas del jsonb de app.service_build
export type PriceType = "from" | "fixed";

export interface Service {
  id: string;
  name: string;
  description: string;
  features: string[];
  priceClp: number;
  priceType: PriceType;
  priceUnit: string | null;
  icon: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date | null;
}
