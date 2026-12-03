'use client'

import { useState, useSyncExternalStore } from 'react'
import { AboutSection } from '@/components/ui/organisms/about-section'
import { BookingModal } from '@/components/ui/organisms/booking-modal'
import { ContactSection } from '@/components/ui/organisms/contact-section'
import { GallerySection } from '@/components/ui/organisms/gallery-section'
import { HeroSection } from '@/components/ui/organisms/hero-section'
import { PublicFooter } from '@/components/ui/organisms/public-footer'
import { PublicNavbar } from '@/components/ui/organisms/public-navbar'
import { ServicesSection } from '@/components/ui/organisms/services-section'
import { PublicLandingLayout } from '@/components/ui/templates/public-landing-layout'
import { usePublicCatalog } from '@/store/hooks/usePublicCatalog.hook'
import { photoUrl } from '@/utils/photo'
import { priceLabels } from '@/utils/price'
import { BookingForm } from './BookingForm'

const LINKS = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#servicios', label: 'Servicios' },
  { href: '#galeria', label: 'Galería' },
  { href: '#sobre-mi', label: 'Sobre Ayline' },
  { href: '#contacto', label: 'Ubicación' },
]

const noSubscription = () => () => {}

export function LandingPage() {
  const { services, works, settings } = usePublicCatalog()
  const [booking, setBooking] = useState<{ service?: string; style?: string } | null>(null)
  // El año se calcula en el navegador: la página se genera al compilar
  const year = useSyncExternalStore(noSubscription, () => String(new Date().getFullYear()), () => '')

  const { hero, about, whatsappPhone, availability, instagramUser } = settings
  const handle = `@${instagramUser}`
  const instagramUrl = `https://instagram.com/${encodeURIComponent(instagramUser)}`
  const openBooking = () => setBooking({})

  return (
    <PublicLandingLayout
      brand={{ name: 'lilly.nails.05', subtitle: `${hero.location} • Manicura` }}
      navbar={(brand) => <PublicNavbar brand={brand} links={LINKS} instagramUrl={instagramUrl} onBook={openBooking} />}
      footer={<PublicFooter name="lilly.nails.05" motto={hero.badge} year={year} instagramUrl={instagramUrl} onBook={openBooking} />}
    >
      <HeroSection content={hero} handle={handle} available={availability === 'available'} onBook={openBooking} />
      <ServicesSection
        services={services.map((s) => ({ key: s.name, name: s.name, description: s.description, features: s.features, icon: s.icon, featured: s.featured, ...priceLabels(s) }))}
        onSelect={(service) => setBooking({ service })}
      />
      <GallerySection
        works={works.map((work) => ({
          key: work.title,
          title: work.title,
          subtitle: work.subtitle,
          description: work.description,
          emoji: work.emoji,
          gradientKey: work.gradientKey,
          imageUrl: photoUrl(work.thumbPath),
          fullImageUrl: photoUrl(work.imagePath),
        }))}
        instagramUrl={instagramUrl}
        handle={handle}
        onRequestStyle={(style) => setBooking({ style })}
      />
      <AboutSection content={about} ownerName={hero.ownerName} location={hero.location} photoUrl={photoUrl(settings.profileImagePath)} />
      <ContactSection location={hero.location} instagramUrl={instagramUrl} handle={handle}>
        <BookingForm idPrefix="contact" services={services} whatsappPhone={whatsappPhone} />
      </ContactSection>
      <BookingModal open={booking !== null} onOpenChange={(open) => !open && setBooking(null)}>
        <BookingForm idPrefix="modal" services={services} whatsappPhone={whatsappPhone} initialService={booking?.service} initialStyle={booking?.style} />
      </BookingModal>
    </PublicLandingLayout>
  )
}
