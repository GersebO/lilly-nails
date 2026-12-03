// Datos de ejemplo del panel para Storybook.
import { CalendarCheck, Images, Sparkles, Store } from 'lucide-react'

export const adminBrand = { name: 'lilly.nails.05', subtitle: 'Panel' }

export const adminItems = [
  { id: 'bookings', href: '/admin/bookings', label: 'Solicitudes', icon: CalendarCheck },
  { id: 'services', href: '/admin/services', label: 'Servicios', icon: Sparkles },
  { id: 'gallery', href: '/admin/gallery', label: 'Galería', icon: Images },
  { id: 'settings', href: '/admin/settings', label: 'Mi negocio', icon: Store },
]

export const adminFields = [
  { name: 'name', label: 'Nombre' },
  { name: 'priceType', label: 'Tipo de precio', type: 'select' as const, options: [{ value: 'from', label: 'Desde' }, { value: 'fixed', label: 'Fijo' }] },
  { name: 'description', label: 'Descripción', type: 'textarea' as const, hint: 'Se muestra en el sitio' },
  { name: 'active', label: 'Visible en el sitio', type: 'checkbox' as const },
]

export const adminListItems = [
  { id: '1', title: 'Camila', detail: 'Softgel Tips Completos', meta: '3 dic, 15:20', badge: { label: 'Nueva', variant: 'default' as const } },
  { id: '2', title: 'Fernanda', detail: 'Esmaltado Permanente', meta: '2 dic, 11:05', badge: { label: 'Confirmada', variant: 'success' as const } },
]
