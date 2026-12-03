export interface IWhatsAppMessage {
  clientName: string
  serviceName: string
  styleRef?: string
  preferredTime?: string
}

/** Formato exacto de ESPEC §5. */
export function buildWhatsAppMessage({ clientName, serviceName, styleRef, preferredTime }: IWhatsAppMessage): string {
  const style = styleRef?.trim() ? ` (estilo: ${styleRef.trim()})` : ''
  const time = preferredTime?.trim() ? ` (preferencia: ${preferredTime.trim()})` : ''
  return `¡Hola Ayline! 🌸 Soy ${clientName.trim()}. Quisiera consultar disponibilidad para *${serviceName}*${style}${time}. ¿Tendrás horas disponibles? ✨`
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}

/**
 * Navega en la misma pestaña, dentro del gesto del usuario: iPhone y el navegador de
 * Instagram bloquean las ventanas nuevas.
 */
export function openWhatsApp(url: string): void {
  window.location.assign(url)
}
