import { SectionHeading } from '@/components/ui/molecules/section-heading'

export interface AboutContent {
  title: string
  paragraphs: string[]
  highlights: { title: string; text: string }[]
}

export interface AboutSectionProps {
  /** Textos editables. */
  content: AboutContent
  /** Nombre de la manicurista. */
  ownerName: string
  /** Comuna. */
  location: string
  /** Foto de perfil, si hay. */
  photoUrl?: string
}

export function AboutSection({ content, ownerName, location, photoUrl }: AboutSectionProps) {
  return (
    <section id="sobre-mi" data-slot="about-section" className="scroll-mt-20 border-y border-border bg-card/70 py-14 @container/about">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 @3xl/about:grid-cols-12">
        <div className="flex flex-col items-center gap-3 @3xl/about:col-span-5">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt={`Foto de ${ownerName}`} loading="lazy" className="size-56 rounded-full border-8 border-rose-soft object-cover shadow-soft" />
          ) : (
            <div className="flex size-56 flex-col items-center justify-center rounded-full border-8 border-rose-soft bg-muted shadow-soft">
              <span aria-hidden className="text-6xl">🌸</span>
              <span className="font-script text-3xl text-primary">{ownerName}</span>
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Nail Artist</span>
            </div>
          )}
          <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-primary">{location} 📍</span>
        </div>
        <div className="space-y-4 @3xl/about:col-span-7">
          <SectionHeading align="left" eyebrow="Conóceme" title={content.title} />
          {content.paragraphs.map((text) => <p key={text} className="text-sm leading-relaxed text-muted-foreground">{text}</p>)}
          <dl className="grid grid-cols-2 gap-4 pt-2">
            {content.highlights.map((item) => (
              <div key={item.title} className="rounded-2xl border border-border bg-muted p-4">
                <dt className="text-lg font-bold text-primary">{item.title}</dt>
                <dd className="text-xs text-muted-foreground">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
