import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Img } from '@/components/ui/Img'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ServiceIcon } from '@/features/services/ServiceIcon'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { servicesApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import { cn } from '@/utils/cn'

/** Dark editorial list; the image panel follows the hovered/focused service. */
export function ServicesSection() {
  const { t, l } = useI18n()
  const { data: services } = useAsync(() => servicesApi.published(), [])
  const [active, setActive] = useState(0)
  const current = services?.[active]

  return (
    <section className="bg-ink py-20 text-white lg:py-32" aria-labelledby="services-title">
      <div className="container-x">
        <SectionHeader
          index="04"
          tone="light"
          eyebrow={t.home.services.eyebrow}
          title={t.home.services.title}
          intro={t.home.services.intro}
        />

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12">
          <ol className="border-t border-white/15 lg:col-span-7">
            {(services ?? []).map((service, index) => (
              <li key={service.id} className="border-b border-white/15">
                <Link
                  to={`${paths.services}#${service.slug}`}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-6 lg:grid-cols-[3.5rem_1fr_auto] lg:py-8"
                >
                  <span className="text-xs text-white/40 tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                  <span>
                    <span
                      className={cn(
                        'block text-xl font-light transition-colors duration-300 lg:text-3xl',
                        active === index ? 'text-white' : 'text-white/60',
                      )}
                    >
                      {l(service.name)}
                    </span>
                    <span className="mt-2 block max-w-lg text-sm leading-relaxed text-white/50">{l(service.summary)}</span>
                  </span>
                  <ArrowRight
                    className={cn(
                      'size-5 transition-all duration-300 rtl:-scale-x-100',
                      active === index ? 'translate-x-0 text-white opacity-100' : '-translate-x-2 opacity-0 rtl:translate-x-2',
                    )}
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ol>

          <div className="relative hidden lg:col-span-5 lg:block">
            <div className="sticky top-28 aspect-[4/5] overflow-hidden bg-white/5">
              <AnimatePresence mode="popLayout">
                {current && (
                  <motion.div
                    key={current.id}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Img src={current.image} alt={l(current.name)} width={1000} sizes="40vw" wrapperClassName="size-full" />
                    <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-linear-to-t from-ink/80 to-transparent p-6">
                      <ServiceIcon name={current.icon} className="size-6 text-white" />
                      <span className="text-sm text-white/80">{l(current.name)}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
