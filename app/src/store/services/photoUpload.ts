/** Los campos van antes que el archivo; los que no tienen valor se omiten. */
export function photoForm(photo: File, fields: Record<string, unknown> = {}): FormData {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) if (value !== undefined) form.append(key, String(value))
  form.append('photo', photo)
  return form
}

/** Subir una foto con datos móviles puede tardar. El navegador pone el separador del formulario. */
export const photoUpload = { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 90000 }
