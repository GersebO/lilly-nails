// Sincronizar con: api/src/scripts/seedContent.ts (claves públicas de app.setting)
export interface IHeroSetting {
  badge: string
  location: string
  title: string
  titleAccent: string
  description: string
  trustItems: string[]
  ownerName: string
  showcaseTitle: string
  showcaseDescription: string
  highlightLabel: string
  happyClientsLabel: string
  floatingTitle: string
  floatingText: string
}

export interface IAboutSetting {
  title: string
  paragraphs: string[]
  highlights: { title: string; text: string }[]
}

export interface IPublicSettings {
  whatsappPhone: string
  instagramUser: string
  availability: 'available' | 'full'
  profileImagePath: string | null
  hero: IHeroSetting
  about: IAboutSetting
}

// Sincronizar con: api/src/schemas/setting.ts (claves editables desde el panel)
export type EditableSettingKey = 'whatsappPhone' | 'instagramUser' | 'availability' | 'hero' | 'about'

export type ISettingUpsertPayload = { [K in EditableSettingKey]: { key: K; value: IPublicSettings[K] } }[EditableSettingKey]

export interface ISetting {
  id: string
  key: string
  value: unknown
  isPublic: boolean
  createdAt: string
  updatedAt: string | null
}
