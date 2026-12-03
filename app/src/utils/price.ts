import type { IService } from '@/store/interfaces/service.interface'

const clp = new Intl.NumberFormat('es-CL')

export const formatClp = (value: number) => `$${clp.format(value)}`

export function priceLabels({ priceClp, priceType, priceUnit }: Pick<IService, 'priceClp' | 'priceType' | 'priceUnit'>) {
  const base = priceType === 'from' ? 'Desde' : 'Precio'
  return { priceCaption: priceUnit ? `${base}, ${priceUnit}` : base, price: formatClp(priceClp) }
}
