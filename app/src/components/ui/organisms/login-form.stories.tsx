import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { useArgState } from '@/components/ui/fixtures/controls'
import { LoginFormView } from './login-form'
import componentSource from './login-form.tsx?raw'

const meta = {
  title: 'Organisms/LoginForm',
  component: LoginFormView,
  parameters: { componentSource },
  args: { email: '', password: '', onChange: fn(), onSubmit: fn() },
  render: function Render(args) {
    const [email, setEmail] = useArgState(args.email)
    const [password, setPassword] = useArgState(args.password)
    return (
      <LoginFormView
        {...args}
        email={email}
        password={password}
        onChange={(field, value) => { (field === 'email' ? setEmail : setPassword)(value); args.onChange(field, value) }}
      />
    )
  },
} satisfies Meta<typeof LoginFormView>

export default meta
type Story = StoryObj<typeof meta>

/** Escribir y enviar. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText('Correo'), 'a@b.cl')
    await userEvent.click(canvas.getByRole('button', { name: 'Entrar' }))
    await expect(canvas.getByLabelText('Correo')).toHaveValue('a@b.cl')
    await expect(args.onSubmit).toHaveBeenCalled()
  },
}

/** Credenciales rechazadas. */
export const WithError: Story = {
  args: { errorMessage: 'Correo o contraseña incorrectos' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('incorrectos')
  },
}
