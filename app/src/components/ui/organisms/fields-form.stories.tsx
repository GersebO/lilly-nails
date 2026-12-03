import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { useArgState } from '@/components/ui/fixtures/controls'
import { adminFields } from '@/components/ui/fixtures/admin'
import { FieldsForm } from './fields-form'
import componentSource from './fields-form.tsx?raw'

const meta = {
  title: 'Organisms/FieldsForm',
  component: FieldsForm,
  parameters: { componentSource },
  args: { idPrefix: 'demo', fields: adminFields, values: { name: '', priceType: 'from', description: '', active: true }, onChange: fn(), onSubmit: fn() },
  render: function Render(args) {
    const [values, setValues] = useArgState(args.values)
    return <FieldsForm {...args} values={values} onChange={(name, value) => { setValues({ ...values, [name]: value }); args.onChange(name, value) }} />
  },
} satisfies Meta<typeof FieldsForm>

export default meta
type Story = StoryObj<typeof meta>

/** Escribir, marcar y guardar. */
export const Playground: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByLabelText('Nombre'), 'Spa')
    await userEvent.click(canvas.getByLabelText('Visible en el sitio'))
    await expect(canvas.getByLabelText('Nombre')).toHaveValue('Spa')
    await expect(canvas.getByLabelText('Visible en el sitio')).not.toBeChecked()
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar' }))
    await expect(args.onSubmit).toHaveBeenCalled()
  },
}

/** Con errores y guardando. */
export const WithErrors: Story = {
  args: { errors: { name: 'Este campo es obligatorio' }, isSaving: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('obligatorio')
    await expect(canvas.getByRole('button', { name: 'Guardando…' })).toBeDisabled()
  },
}
