import { ClipboardList, Minus, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/States'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { useQuoteList } from '@/hooks/useQuoteList'
import { catalogItemPath, paths } from '@/routes/paths'

export function QuoteListPage() {
  const { t, l, f } = useI18n()
  const { items, count, update, remove, clear } = useQuoteList()
  useDocumentMeta(t.quoteList.title, t.quoteList.intro)

  return (
    <>
      <PageHeader
        eyebrow={t.quoteList.eyebrow}
        title={t.quoteList.title}
        intro={t.quoteList.intro}
        crumbs={[{ label: t.quoteList.title }]}
      />

      <section className="container-x py-12 lg:py-16">
        {items.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="size-5" aria-hidden />}
            title={t.quoteList.emptyTitle}
            body={t.quoteList.emptyBody}
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button to={paths.products} arrow>
                  {t.quoteList.browse}
                </Button>
                <Button to={paths.accessories} variant="outline">
                  {t.nav.accessories}
                </Button>
              </div>
            }
          />
        ) : (
          <div className="grid gap-10 lg:grid-cols-12">
            <ul className="border-t border-ink lg:col-span-8">
              {items.map((item) => (
                <li key={item.id} className="grid gap-5 border-b border-line py-6 sm:grid-cols-[8rem_1fr]">
                  <Link to={catalogItemPath(item)} className="block">
                    <Img src={item.image} alt={l(item.name)} width={300} sizes="128px" wrapperClassName="aspect-square" />
                  </Link>
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="eyebrow">{item.kind === 'product' ? t.nav.products : t.nav.accessories}</p>
                        <Link to={catalogItemPath(item)} className="mt-1 block text-lg text-ink hover:text-steel">
                          {l(item.name)}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        className="p-2 text-stone transition hover:text-danger"
                        aria-label={`${t.common.remove}: ${l(item.name)}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-end gap-4">
                      <div>
                        <p className="mb-2 text-xs text-stone">{t.quoteList.quantity}</p>
                        <div className="flex h-10 items-center border border-line bg-white">
                          <button
                            type="button"
                            onClick={() => update(item.id, { quantity: Math.max(1, item.quantity - 1) })}
                            className="flex size-10 items-center justify-center text-ink hover:bg-mist disabled:opacity-40"
                            disabled={item.quantity <= 1}
                            aria-label={t.quoteList.decrease}
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(event) => update(item.id, { quantity: Math.max(1, Number(event.target.value) || 1) })}
                            className="h-full w-14 border-x border-line text-center text-sm tabular-nums focus:outline-none"
                            aria-label={t.quoteList.quantity}
                          />
                          <button
                            type="button"
                            onClick={() => update(item.id, { quantity: item.quantity + 1 })}
                            className="flex size-10 items-center justify-center text-ink hover:bg-mist"
                            aria-label={t.quoteList.increase}
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                      </div>
                      <label className="min-w-56 flex-1">
                        <span className="mb-2 block text-xs text-stone">{t.quoteList.note}</span>
                        <input
                          type="text"
                          value={item.note}
                          onChange={(event) => update(item.id, { note: event.target.value })}
                          placeholder={t.quoteList.notePlaceholder}
                          className="field-input h-10"
                        />
                      </label>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="lg:col-span-4">
              <div className="border border-line bg-white p-6 lg:sticky lg:top-28">
                <p className="eyebrow">{t.quoteList.title}</p>
                <p className="mt-3 text-3xl font-light tabular-nums">{f(t.quoteList.count, { count })}</p>
                <p className="mt-4 text-sm leading-relaxed text-stone">{t.product.pricingNote}</p>
                <Button to={paths.quote} size="lg" className="mt-6 w-full" arrow>
                  {t.quoteList.continue}
                </Button>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <Link to={paths.products} className="text-stone hover:text-ink">
                    {t.quoteList.browse}
                  </Link>
                  <button type="button" onClick={clear} className="text-stone hover:text-danger">
                    {t.quoteList.clear}
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </>
  )
}
