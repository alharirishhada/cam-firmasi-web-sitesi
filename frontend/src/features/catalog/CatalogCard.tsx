import { Check, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { TextLink } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { useI18n } from '@/hooks/useI18n'
import { useQuoteList } from '@/hooks/useQuoteList'
import { useToast } from '@/hooks/useToast'
import { catalogItemPath } from '@/routes/paths'
import type { CatalogItem } from '@/types'
import { cn } from '@/utils/cn'

interface CatalogCardProps {
  item: CatalogItem
  categoryLabel?: string
  priority?: boolean
  className?: string
}

/** Showroom-style card: tall image, category eyebrow, name, summary and quote-list action. */
export function CatalogCard({ item, categoryLabel, priority, className }: CatalogCardProps) {
  const { t, l } = useI18n()
  const quoteList = useQuoteList()
  const { notify } = useToast()
  const inList = quoteList.has(item.slug)
  const to = catalogItemPath(item)
  const name = l(item.name)
  // Accessories lead with a technical drawing; the list shows the application photo, revealing the drawing on hover.
  const [primary, secondary] = item.kind === 'accessory' ? [item.images[1] ?? item.images[0], item.images[0]] : item.images

  return (
    <article className={cn('group flex flex-col', className)}>
      <Link to={to} className="relative block aspect-[4/5] overflow-hidden bg-mist" tabIndex={-1} aria-hidden>
        <Img
          src={primary}
          alt=""
          width={900}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
          priority={priority}
          wrapperClassName="absolute inset-0"
          className="transition-transform duration-[1.2s] ease-architect group-hover:scale-[1.04]"
        />
        {secondary && item.kind === 'accessory' && (
          <Img
            src={secondary}
            alt=""
            width={900}
            wrapperClassName="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        <span className="absolute start-4 top-4 bg-white/95 px-2.5 py-1 text-[0.625rem] font-medium tracking-[0.18em] text-ink uppercase">
          {item.sku}
        </span>
      </Link>
      <div className="flex flex-1 flex-col border-b border-line pt-5 pb-5">
        {categoryLabel && <p className="eyebrow">{categoryLabel}</p>}
        <h3 className="mt-2 text-lg leading-snug font-normal text-ink">
          <Link to={to} className="transition-colors hover:text-steel">
            {name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone">{l(item.summary)}</p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-5">
          <TextLink to={to}>{t.common.viewDetails}</TextLink>
          <button
            type="button"
            onClick={() => {
              if (inList) return
              quoteList.add(item)
              notify(`${name} — ${t.common.inQuoteList}`)
            }}
            aria-label={inList ? t.common.inQuoteList : `${t.common.addToQuote}: ${name}`}
            title={inList ? t.common.inQuoteList : t.common.addToQuote}
            className={cn(
              'flex size-9 items-center justify-center border transition-colors',
              inList ? 'border-steel bg-steel text-white' : 'border-line text-ink hover:border-ink',
            )}
          >
            {inList ? <Check className="size-4" /> : <Plus className="size-4" />}
          </button>
        </div>
      </div>
    </article>
  )
}

export function CatalogCardSkeleton() {
  return (
    <div aria-hidden>
      <div className="aspect-[4/5] animate-pulse bg-mist" />
      <div className="mt-5 h-3 w-24 animate-pulse bg-mist" />
      <div className="mt-3 h-5 w-3/4 animate-pulse bg-mist" />
      <div className="mt-3 h-4 w-full animate-pulse bg-mist" />
    </div>
  )
}
