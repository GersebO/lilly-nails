import type { FieldDefinition, FieldValues } from '@/components/ui/organisms/fields-form'
import type { IPublicSettings, ISettingUpsertPayload } from '@/store/interfaces/setting.interface'
import { fallbackSettings } from './fallbackContent'
import { lines } from './adminForms'

export const SAMPLE_PHONE = '56900000000'

export interface ISettingSection {
  id: string
  title: string
  fields: FieldDefinition[]
  toForm: (values: Partial<IPublicSettings>) => FieldValues
  toPayloads: (form: FieldValues) => ISettingUpsertPayload[]
  /** Traduce el campo del error de la API al campo del formulario. */
  errorField: (apiField: string) => string
}

const text = (form: FieldValues, name: string) => String(form[name] ?? '').trim()
const defaults = fallbackSettings(SAMPLE_PHONE)

const HERO_FIELDS: [keyof IPublicSettings['hero'], string][] = [
  ['title', 'Título'], ['titleAccent', 'Final del título (en color)'], ['description', 'Texto de bienvenida'],
  ['badge', 'Frase destacada'], ['location', 'Comuna'], ['ownerName', 'Tu nombre'],
  ['trustItems', 'Puntos de confianza'], ['showcaseTitle', 'Tarjeta: título'], ['showcaseDescription', 'Tarjeta: texto'],
  ['highlightLabel', 'Tarjeta: etiqueta'], ['happyClientsLabel', 'Texto de clientas'],
  ['floatingTitle', 'Aviso flotante: título'], ['floatingText', 'Aviso flotante: texto'],
]

const ABOUT_HIGHLIGHTS = [0, 1, 2, 3]

export const SETTING_SECTIONS: ISettingSection[] = [
  {
    id: 'contact',
    title: 'Contacto y disponibilidad',
    fields: [
      { name: 'whatsappPhone', label: 'Número de WhatsApp', type: 'tel', hint: 'Empieza con 569 y tiene 11 dígitos' },
      { name: 'instagramUser', label: 'Usuario de Instagram' },
      { name: 'availability', label: 'Disponibilidad', type: 'select', options: [{ value: 'available', label: 'Disponible' }, { value: 'full', label: 'Sin cupos' }] },
    ],
    toForm: (v) => ({ whatsappPhone: v.whatsappPhone ?? '', instagramUser: v.instagramUser ?? '', availability: v.availability ?? 'available' }),
    toPayloads: (f) => [
      // Se aceptan espacios y "+" al escribir el número
      { key: 'whatsappPhone', value: text(f, 'whatsappPhone').replace(/[\s+()-]/g, '') },
      { key: 'instagramUser', value: text(f, 'instagramUser') },
      { key: 'availability', value: f.availability as IPublicSettings['availability'] },
    ],
    errorField: () => '',
  },
  {
    id: 'hero',
    title: 'Textos del inicio',
    fields: HERO_FIELDS.map(([name, label]) => ({
      name,
      label,
      type: name === 'description' || name === 'trustItems' ? 'textarea' : 'text',
      hint: name === 'trustItems' ? 'Uno por línea' : undefined,
    })),
    toForm: (v) => {
      const hero = { ...defaults.hero, ...v.hero }
      return { ...hero, trustItems: hero.trustItems.join('\n') }
    },
    toPayloads: (f) => {
      const entries = HERO_FIELDS.map(([name]) => [name, name === 'trustItems' ? lines(text(f, name)) : text(f, name)])
      return [{ key: 'hero', value: Object.fromEntries(entries) as IPublicSettings['hero'] }]
    },
    errorField: (field) => field.split('.')[1] ?? '',
  },
  {
    id: 'about',
    title: 'Sobre ti',
    fields: [
      { name: 'title', label: 'Título' },
      { name: 'paragraphs', label: 'Tu presentación', type: 'textarea', hint: 'Cada línea es un párrafo' },
      ...ABOUT_HIGHLIGHTS.flatMap((i): FieldDefinition[] => [
        { name: `highlightTitle${i}`, label: `Destacado ${i + 1}: título` },
        { name: `highlightText${i}`, label: `Destacado ${i + 1}: texto` },
      ]),
    ],
    toForm: (v) => {
      const about = { ...defaults.about, ...v.about }
      return {
        title: about.title,
        paragraphs: about.paragraphs.join('\n'),
        ...Object.fromEntries(ABOUT_HIGHLIGHTS.flatMap((i) => [
          [`highlightTitle${i}`, about.highlights[i]?.title ?? ''],
          [`highlightText${i}`, about.highlights[i]?.text ?? ''],
        ])),
      }
    },
    toPayloads: (f) => [{
      key: 'about',
      value: {
        title: text(f, 'title'),
        paragraphs: lines(text(f, 'paragraphs')),
        highlights: ABOUT_HIGHLIGHTS
          .map((i) => ({ title: text(f, `highlightTitle${i}`), text: text(f, `highlightText${i}`) }))
          .filter((h) => h.title || h.text),
      },
    }],
    errorField: (field) => (field.startsWith('value.highlights') ? 'highlightTitle0' : field.split('.')[1] ?? ''),
  },
]
