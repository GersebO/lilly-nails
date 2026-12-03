/** Solo se vuelve a rutas del panel: evita que ?next= lleve a otro sitio. */
export function safeNextPath(next: string | null): string {
  return next && /^\/admin(\/[a-z-]+)*$/.test(next) && next !== '/admin/login' ? next : '/admin/bookings'
}
