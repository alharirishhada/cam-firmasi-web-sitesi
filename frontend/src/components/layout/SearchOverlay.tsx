import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Img } from '@/components/ui/Img'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { useI18n } from '@/hooks/useI18n'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { searchSite, type SearchResults } from '@/services/searchService'

interface ResultRow {
  key: string
  to: string
  title: string
  meta: string
  image?: string
}

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, l, f } = useI18n()
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query.trim(), 220)
  const inputRef = useRef<HTMLInputElement>(null)

  useLockBodyScroll(open)
  useEscapeKey(open, onClose)

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus())
  }, [open])

  const { data, loading } = useAsync<SearchResults | null>(
    () => (debounced.length >= 2 ? searchSite(debounced) : Promise.resolve(null)),
    [debounced],
  )

  const groups: { label: string; rows: ResultRow[] }[] = data
    ? [
        {
          label: t.search.groups.products,
          rows: data.products.map((item) => ({
            key: item.id,
            to: `/products/${item.slug}`,
            title: l(item.name),
            meta: item.sku,
            image: item.images[0],
          })),
        },
        {
          label: t.search.groups.accessories,
          rows: data.accessories.map((item) => ({
            key: item.id,
            to: `/accessories/${item.slug}`,
            title: l(item.name),
            meta: item.sku,
            image: item.images[1] ?? item.images[0],
          })),
        },
        {
          label: t.search.groups.projects,
          rows: data.projects.map((item) => ({
            key: item.id,
            to: `/projects/${item.slug}`,
            title: l(item.title),
            meta: l(item.location),
            image: item.cover,
          })),
        },
        {
          label: t.search.groups.services,
          rows: data.services.map((item) => ({
            key: item.id,
            to: `/services#${item.slug}`,
            title: l(item.name),
            meta: l(item.summary),
            image: item.image,
          })),
        },
      ].filter((group) => group.rows.length > 0)
    : []

  const showEmpty = debounced.length >= 2 && !loading && groups.length === 0

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] bg-ink/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t.search.label}
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[85vh] overflow-y-auto bg-paper"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="container-x py-6 lg:py-10">
              <div className="flex items-center gap-4 border-b border-ink pb-4">
                <Search className="size-6 shrink-0 text-stone" aria-hidden />
                <label htmlFor="site-search" className="sr-only">
                  {t.search.label}
                </label>
                <input
                  id="site-search"
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.search.placeholder}
                  autoComplete="off"
                  className="w-full bg-transparent text-2xl font-light text-ink placeholder:text-stone/60 focus:outline-none lg:text-4xl"
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 text-stone transition hover:text-ink"
                  aria-label={t.common.close}
                >
                  <X className="size-6" />
                </button>
              </div>

              <div className="mt-8 min-h-24" aria-live="polite">
                {debounced.length < 2 && <p className="text-sm text-stone">{t.search.hint}</p>}
                {showEmpty && <p className="text-sm text-stone">{f(t.search.empty, { query: debounced })}</p>}
                <div className="grid gap-10 md:grid-cols-2">
                  {groups.map((group) => (
                    <section key={group.label}>
                      <h3 className="eyebrow mb-3">{group.label}</h3>
                      <ul className="divide-y divide-line border-y border-line">
                        {group.rows.map((row) => (
                          <li key={row.key}>
                            <Link to={row.to} onClick={onClose} className="group flex items-center gap-4 py-3">
                              {row.image && (
                                <Img src={row.image} alt="" width={160} sizes="64px" wrapperClassName="size-14 shrink-0" />
                              )}
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-ink">{row.title}</span>
                                <span className="block truncate text-xs text-stone">{row.meta}</span>
                              </span>
                              <ArrowRight
                                className="size-4 text-stone transition group-hover:translate-x-1 group-hover:text-ink rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
                                aria-hidden
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
