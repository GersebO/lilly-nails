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
