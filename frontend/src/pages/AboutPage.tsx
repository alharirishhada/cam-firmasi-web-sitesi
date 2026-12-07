import { Award } from 'lucide-react'
import { QuoteCta } from '@/components/sections/QuoteCta'
import { Img } from '@/components/ui/Img'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { IMG } from '@/data/images'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'

export function AboutPage() {
  const { t } = useI18n()
  useDocumentMeta(t.nav.about, t.about.intro)

  const milestones = [
    { year: '1998', image: IMG.workshop },
    { year: '2006', image: IMG.factory },
    { year: '2012', image: IMG.villaBalustrade },
    { year: '2024', image: IMG.facadeTowers },
  ]

  return (
    <>
      <PageHeader
        eyebrow={t.about.eyebrow}
        title={t.about.title}
        intro={t.about.intro}
        crumbs={[{ label: t.nav.about }]}
        image={IMG.glassAtrium}
      />

      <section className="container-x grid gap-12 py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="story-title">
        <Reveal className="lg:col-span-4">
          <p className="eyebrow">01</p>
          <h2 id="story-title" className="mt-4 text-headline font-light">
            {t.about.story.title}
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="space-y-6 text-lg leading-relaxed text-ink/80 lg:col-span-7 lg:col-start-6">
          <p>{t.about.story.body1}</p>
          <p className="text-stone">{t.about.story.body2}</p>
        </Reveal>
      </section>

      <section className="container-x pb-20 lg:pb-28" aria-hidden>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {milestones.map((milestone, index) => (
            <Reveal key={milestone.year} delay={index * 0.06} className={index % 2 ? 'lg:mt-16' : ''}>
              <Img src={milestone.image} alt="" width={700} sizes="25vw" wrapperClassName="aspect-[3/4]" />
              <p className="mt-3 text-sm text-stone tabular-nums">{milestone.year}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white py-20 lg:py-28" aria-labelledby="values-title">
        <div className="container-x">
          <SectionHeader index="02" eyebrow={t.about.eyebrow} title={t.about.values.title} />
          <ul className="mt-14 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {t.about.values.items.map((value, index) => (
              <Reveal as="li" key={value.title} delay={index * 0.06} className="bg-white p-8 lg:min-h-64">
                <span className="text-xs text-stone tabular-nums">0{index + 1}</span>
                <h3 className="mt-10 text-xl font-light text-ink">{value.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone">{value.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ink text-white" aria-labelledby="facility-title">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-80 lg:min-h-[36rem]">
            <Img src={IMG.factory} alt={t.about.facility.title} width={1400} sizes="50vw" wrapperClassName="absolute inset-0" />
          </div>
          <Reveal className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:px-20">
            <p className="eyebrow text-white/50">{t.about.facility.eyebrow}</p>
            <h2 id="facility-title" className="mt-4 text-headline font-light">
              {t.about.facility.title}
            </h2>
            <p className="mt-6 text-base leading-relaxed text-white/70">{t.about.facility.body}</p>
            <ul className="mt-10 border-t border-white/15">
              {t.about.facility.items.map((item) => (
                <li key={item} className="border-b border-white/15 py-4 text-sm text-white/85">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="container-x py-20 lg:py-28" aria-labelledby="certs-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h2 id="certs-title" className="text-3xl font-light">
              {t.about.certifications.title}
            </h2>
          </Reveal>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {t.about.certifications.items.map((item, index) => (
              <Reveal as="li" key={item} delay={index * 0.05} className="flex items-start gap-4 border border-line bg-white p-5">
                <Award className="size-5 shrink-0 text-steel" strokeWidth={1.25} aria-hidden />
                <span className="text-sm text-ink">{item}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <QuoteCta />
    </>
  )
}
