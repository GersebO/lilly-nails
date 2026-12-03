// Datos de ejemplo del panel para Storybook.
import { CalendarCheck, Images, Sparkles, Store } from 'lucide-react'

export const adminBrand = { name: 'lilly.nails.05', subtitle: 'Panel' }

export const adminItems = [
  { id: 'bookings', href: '/admin/bookings', label: 'Solicitudes', icon: CalendarCheck },
  { id: 'services', href: '/admin/services', label: 'Servicios', icon: Sparkles },
  { id: 'gallery', href: '/admin/gallery', label: 'Galería', icon: Images },
  { id: 'settings', href: '/admin/settings', label: 'Mi negocio', icon: Store },
]
