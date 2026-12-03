import { Button } from '@/components/ui/atoms/button'
import { Input } from '@/components/ui/atoms/input'
import { Label } from '@/components/ui/atoms/label'

export interface LoginFormViewProps {
  /** Correo escrito. */
  email: string
  /** Contraseña escrita. */
  password: string
  /** Errores por campo. */
  errors?: { email?: string; password?: string }
  /** Error general del ingreso. */
  errorMessage?: string
  /** Enviando. */
  isLoading?: boolean
  /** Cambio de un campo. */
  onChange: (field: 'email' | 'password', value: string) => void
  /** Envío. */
  onSubmit: () => void
}

export function LoginFormView({ email, password, errors = {}, errorMessage, isLoading = false, onChange, onSubmit }: LoginFormViewProps) {
  return (
    <form data-slot="login-form" noValidate className="space-y-4" onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      <div>
        <Label htmlFor="login-email">Correo</Label>
        <Input id="login-email" type="email" inputMode="email" autoComplete="username" value={email} aria-invalid={Boolean(errors.email)} onChange={(e) => onChange('email', e.target.value)} />
        {errors.email && <p role="alert" className="mt-1 text-xs text-destructive">{errors.email}</p>}
      </div>
      <div>
        <Label htmlFor="login-password">Contraseña</Label>
        <Input id="login-password" type="password" autoComplete="current-password" value={password} aria-invalid={Boolean(errors.password)} onChange={(e) => onChange('password', e.target.value)} />
        {errors.password && <p role="alert" className="mt-1 text-xs text-destructive">{errors.password}</p>}
      </div>
      {errorMessage && <p role="alert" className="rounded-xl bg-warning-soft px-3 py-2 text-sm text-warning">{errorMessage}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>{isLoading ? 'Entrando…' : 'Entrar'}</Button>
    </form>
  )
}
