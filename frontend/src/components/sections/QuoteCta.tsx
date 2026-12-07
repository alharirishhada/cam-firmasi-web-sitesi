import { Button } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { Reveal } from '@/components/ui/Reveal'
import { IMG } from '@/data/images'
import { useI18n } from '@/hooks/useI18n'
import { paths } from '@/routes/paths'

/** Closing call-to-action used on the homepage and inner pages. */
export function QuoteCta({ title, image = IMG.drawing }: { title?: string; image?: string }) {
  const { t } = useI18n()
  return (
    <section className="bg-paper py-16 lg:py-24" aria-labelledby="quote-cta-title">
      <div className="container-x">
        <div className="grid overflow-hidden bg-ink text-white lg:grid-cols-12">
          <div className="relative min-h-64 lg:col-span-5 lg:min-h-[28rem]">
            <Img src={image} alt="" width={1000} wrapperClassName="absolute inset-0" className="opacity-80" />
          </div>
          <Reveal className="flex flex-col justify-center gap-8 p-8 sm:p-12 lg:col-span-7 lg:p-16">
            <p className="eyebrow text-white/50">{t.home.cta.eyebrow}</p>
            <h2 id="quote-cta-title" className="max-w-2xl text-3xl leading-tight font-light text-balance lg:text-[2.75rem]">
              {title ?? t.home.cta.title}
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-white/65">{t.home.cta.body}</p>
            <div className="flex flex-wrap gap-3">
              <Button to={paths.quote} variant="light" size="lg" arrow>
                {t.home.cta.primary}
              </Button>
              <Button to={paths.contact} variant="outline-light" size="lg">
                {t.home.cta.secondary}
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
