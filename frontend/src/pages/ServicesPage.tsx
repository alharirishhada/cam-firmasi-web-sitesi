import { Check } from 'lucide-react'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { QuoteCta } from '@/components/sections/QuoteCta'
import { Button } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ErrorState, Skeleton } from '@/components/ui/States'
import { IMG } from '@/data/images'
import { ServiceIcon } from '@/features/services/ServiceIcon'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { servicesApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import { cn } from '@/utils/cn'

export function ServicesPage() {
  const { t, l } = useI18n()
  useDocumentMeta(t.nav.services, t.services.intro)
  const { hash } = useLocation()
  const { data: services, error, reload } = useAsync(() => servicesApi.published(), [])

  // Deep links from the homepage and search (e.g. /services#installation).
  useEffect(() => {
    if (!services || !hash) return
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [services, hash])

  return (
    <>
      <PageHeader
        eyebrow={t.services.eyebrow}
        title={t.services.title}
        intro={t.services.intro}
        crumbs={[{ label: t.nav.services }]}
        image={IMG.installer}
      />

      {services && (
        <nav aria-label={t.nav.services} className="border-b border-line bg-white">
          <ul className="container-x flex gap-6 overflow-x-auto py-4 text-sm whitespace-nowrap scrollbar-none">
            {services.map((service, index) => (
              <li key={service.id}>
                <a href={`#${service.slug}`} className="flex items-center gap-2 text-stone transition-colors hover:text-ink">
                  <span className="text-xs tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                  {l(service.name)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="bg-paper">
        {Boolean(error) && <ErrorState onRetry={reload} className="container-x my-16" />}
        {!services && !error && (
          <div className="container-x grid gap-10 py-20 lg:grid-cols-2">
            <Skeleton className="aspect-[4/3]" />
            <Skeleton className="h-64" />
          </div>
        )}
        {services?.map((service, index) => {
          const reversed = index % 2 === 1
          return (
            <section
              key={service.id}
              id={service.slug}
              className="scroll-mt-20 border-b border-line py-16 lg:py-24"
              aria-labelledby={`${service.slug}-title`}
            >
              <div className="container-x grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                <Reveal className={cn('lg:col-span-6', reversed && 'lg:order-2')}>
                  <Img
                    src={service.image}
                    alt={l(service.name)}
                    width={1200}
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    wrapperClassName="aspect-[4/3]"
                  />
                </Reveal>
                <Reveal delay={0.1} className={cn('lg:col-span-5', reversed ? 'lg:order-1' : 'lg:col-start-8')}>
                  <div className="flex items-center gap-4">
                    <span className="flex size-12 items-center justify-center border border-line bg-white">
                      <ServiceIcon name={service.icon} className="size-6 text-steel" />
                    </span>
                    <span className="text-xs text-stone tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h2 id={`${service.slug}-title`} className="mt-6 text-4xl leading-tight font-light">
                    {l(service.name)}
                  </h2>
                  <p className="mt-5 text-base leading-relaxed text-stone">{l(service.description)}</p>
                  <h3 className="eyebrow mt-8">{t.services.capabilities}</h3>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {service.capabilities.map((capability, capabilityIndex) => (
                      <li key={capabilityIndex} className="flex gap-3 text-sm text-ink">
                        <Check className="mt-0.5 size-4 shrink-0 text-steel" aria-hidden />
                        {l(capability)}
                      </li>
                    ))}
                  </ul>
                  <Button to={paths.quote} variant="outline" className="mt-10" arrow>
                    {t.common.requestQuote}
                  </Button>
                </Reveal>
              </div>
            </section>
          )
        })}
      </div>

      <section className="bg-white py-20 lg:py-28" aria-labelledby="process-title">
        <div className="container-x">
          <SectionHeader eyebrow={t.services.process.eyebrow} title={t.services.process.title} />
          <ol className="mt-14 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {t.services.process.steps.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 0.07} className="bg-white p-8 lg:min-h-72">
                <span className="text-5xl font-light text-steel/30 tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-10 text-lg text-ink">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <QuoteCta />
    </>
  )
}
