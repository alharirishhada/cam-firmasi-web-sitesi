import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { ErrorState, Skeleton } from '@/components/ui/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { faqApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import type { FaqItem } from '@/types'
import { cn } from '@/utils/cn'

const GROUPS: FaqItem['group'][] = ['products', 'orders', 'installation', 'general']

function FaqEntry({ item, open, onToggle }: { item: FaqItem; open: boolean; onToggle: () => void }) {
  const { l } = useI18n()
  const id = useId()
  return (
    <li className="border-b border-line">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={id}
          className="flex w-full items-start justify-between gap-6 py-6 text-start text-lg text-ink transition-colors hover:text-steel"
        >
          {l(item.question)}
          <Plus
            className={cn('mt-1 size-5 shrink-0 transition-transform duration-300', open && 'rotate-45')}
            aria-hidden
          />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-3xl pb-6 text-base leading-relaxed text-stone">{l(item.answer)}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

export function FaqPage() {
  const { t } = useI18n()
  useDocumentMeta(t.faq.title, t.faq.intro)
  const { data: faqs, error, reload } = useAsync(() => faqApi.list(), [])
  const [open, setOpen] = useState<string | null>('faq-1')

  return (
    <>
      <PageHeader eyebrow={t.faq.eyebrow} title={t.faq.title} intro={t.faq.intro} crumbs={[{ label: t.nav.faq }]} />

      <section className="container-x grid gap-12 py-16 lg:grid-cols-12 lg:py-24">
        <nav aria-label={t.faq.title} className="lg:col-span-3">
          <ul className="flex gap-2 overflow-x-auto scrollbar-none lg:sticky lg:top-28 lg:flex-col lg:gap-1">
            {GROUPS.map((group) => (
              <li key={group}>
                <a
                  href={`#faq-${group}`}
                  className="block border border-line bg-white px-4 py-2.5 text-sm whitespace-nowrap text-ink transition-colors hover:border-ink lg:border-0 lg:border-s-2 lg:border-transparent lg:bg-transparent lg:hover:border-ink"
                >
                  {t.faq.groups[group]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-8 lg:col-start-5">
          {Boolean(error) && <ErrorState onRetry={reload} />}
          {!faqs && !error && (
            <div className="space-y-4">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-16" />
              ))}
            </div>
          )}
          {faqs &&
            GROUPS.map((group) => {
              const items = faqs.filter((item) => item.group === group)
              if (!items.length) return null
              return (
                <section key={group} id={`faq-${group}`} className="mb-14 scroll-mt-28" aria-labelledby={`faq-${group}-title`}>
                  <h2 id={`faq-${group}-title`} className="eyebrow mb-2 text-ink">
                    {t.faq.groups[group]}
                  </h2>
                  <ul className="border-t border-ink">
                    {items.map((item) => (
                      <FaqEntry
                        key={item.id}
                        item={item}
                        open={open === item.id}
                        onToggle={() => setOpen((current) => (current === item.id ? null : item.id))}
                      />
                    ))}
                  </ul>
                </section>
              )
            })}

          <div className="mt-6 flex flex-col gap-6 bg-ink p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h2 className="text-2xl font-light">{t.faq.stillTitle}</h2>
              <p className="mt-2 text-sm text-white/65">{t.faq.stillBody}</p>
            </div>
            <Button to={paths.contact} variant="light" arrow>
              {t.common.contactUs}
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
