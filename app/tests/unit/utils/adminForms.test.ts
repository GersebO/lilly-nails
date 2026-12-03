import { describe, expect, it } from 'vitest'
import { formToBooking, formToService, fromLocalInput, parsePrice, serviceToForm, toLocalInput } from '@/utils/adminForms'
import { fallbackSettings } from '@/utils/fallbackContent'
import { SETTING_SECTIONS } from '@/utils/settingForms'

const section = (id: string) => SETTING_SECTIONS.find((s) => s.id === id)!

describe('formularios del panel', () => {
  it.each([['12000', 12000], ['$12.000', 12000], ['0', 0]])('precio %s', (input, expected) => {
    expect(parsePrice(input)).toBe(expected)
  })

  it.each(['', 'doce', '-5', '1,5'])('precio no válido %j', (input) => {
    expect(parsePrice(input)).toBeNaN()
  })

  it('la fecha confirmada va y vuelve sin correrse', () => {
    const iso = '2026-12-10T15:00:00.000Z'
    expect(fromLocalInput(toLocalInput(iso))).toBe(iso)
    expect(formToBooking('b', { status: 'nueva', confirmedAt: '', internalNote: ' ' })).toMatchObject({ confirmedAt: null, internalNote: null })
  })

  it('las características van una por línea', () => {
    const form = { ...serviceToForm(null, 3), name: 'Spa', priceClp: '5.000', features: 'Uno\n\n Dos ' }
    expect(formToService(undefined, form)).toMatchObject({ features: ['Uno', 'Dos'], priceClp: 5000, sortOrder: 3, priceUnit: null })
  })

  it('el número se limpia al guardar', () => {
    const payloads = section('contact').toPayloads({ whatsappPhone: '+56 9 1111 1111', instagramUser: 'x', availability: 'full' })
    expect(payloads[0]).toEqual({ key: 'whatsappPhone', value: '56911111111' })
  })

  it.each(['hero', 'about'] as const)('los textos de %s no cambian al abrir y guardar', (key) => {
    const values = fallbackSettings('56900000000')
    expect(section(key).toPayloads(section(key).toForm(values))[0].value).toEqual(values[key])
  })
})
