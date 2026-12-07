import { Button } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { Reveal } from '@/components/ui/Reveal'
import { IMG } from '@/data/images'
import { useI18n } from '@/hooks/useI18n'
import { useSiteData } from '@/hooks/useSiteData'
import { paths } from '@/routes/paths'

export function AboutSplit() {
  const { t, l, lang } = useI18n()
  const { content } = useSiteData()
  const fmt = new Intl.NumberFormat(lang === 'ar' ? 'ar' : lang === 'tr' ? 'tr-TR' : 'en-GB')

  const stats = [
    { value: '25+', label: t.home.about.stats.years },
    { value: `${fmt.format(1200)}+`, label: t.home.about.stats.projects },
    { value: `${fmt.format(450)}k`, label: t.home.about.stats.capacity },
    { value: '160', label: t.home.about.stats.team },
  ]

  return (
    <section className="border-y border-line bg-white" aria-labelledby="about-title">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-[26rem] lg:min-h-[44rem]">
          <Img
            src={IMG.factory}
            alt={t.about.facility.title}
            width={1400}
            sizes="(min-width: 1024px) 50vw, 100vw"
            wrapperClassName="absolute inset-0"
          />
          <div className="absolute end-0 bottom-0 hidden w-2/5 border-s-8 border-t-8 border-white sm:block">
            <Img src={IMG.workshop} alt="" width={700} sizes="20vw" wrapperClassName="aspect-[4/5]" />
          </div>
        </div>

        <div className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:px-20 lg:py-24">
          <Reveal>
            <p className="eyebrow flex items-center gap-3">
              <span className="text-ink tabular-nums">02</span>
              <span className="h-px w-8 bg-ink/20" aria-hidden />
              {t.home.about.eyebrow}
            </p>
            <h2 id="about-title" className="mt-5 text-headline font-light text-balance">
              {t.home.about.title}
            </h2>
            <p className="mt-8 text-base leading-relaxed text-stone">{l(content.aboutIntro) || t.home.about.body}</p>
            <p className="mt-4 text-base leading-relaxed text-stone">{t.home.about.body2}</p>
          </Reveal>

          <dl className="mt-12 grid grid-cols-2 border-t border-line">
            {stats.map((stat, index) => (
              <Reveal
                key={stat.label}
                delay={index * 0.06}
                className="border-b border-line py-6 odd:border-e odd:pe-6 even:ps-6"
              >
                <dt className="text-xs text-stone">{stat.label}</dt>
                <dd className="mt-2 text-4xl font-light tracking-tight text-ink tabular-nums">{stat.value}</dd>
              </Reveal>
            ))}
          </dl>

          <div className="mt-10">
            <Button to={paths.about} variant="outline" arrow>
              {t.home.about.cta}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
