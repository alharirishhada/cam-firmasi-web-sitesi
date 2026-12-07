import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { accessoriesApi, productsApi } from '@/services/catalogService'
import type { FacetOption, FilterKey } from '@/services/catalogQuery'
import { categoriesApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import type { CatalogItem, CatalogKind, SortOption } from '@/types'
import { cn } from '@/utils/cn'
import { CatalogCard, CatalogCardSkeleton } from './CatalogCard'
import { COLOR_SWATCHES, filterOptionLabel } from './optionLabels'
import { useCatalogParams } from './useCatalogParams'

interface CatalogViewProps {
  kind: CatalogKind
  filterKeys: FilterKey[]
}

const SORTS: SortOption[] = ['featured', 'name-asc', 'name-desc', 'newest']

export function CatalogView({ kind, filterKeys }: CatalogViewProps) {
  const { t, l, f, lang } = useI18n()
  const copy = kind === 'product' ? t.catalog.products : t.catalog.accessories
  useDocumentMeta(copy.title, copy.intro)

  const { query, setCategory, setSearch, setSort, toggleFilter, clearFilters, activeCount } =
    useCatalogParams(filterKeys)
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Local search text, debounced into the URL; re-synced when the URL changes elsewhere (e.g. "clear all").
  const [searchText, setSearchText] = useState(query.search ?? '')
  const [syncedSearch, setSyncedSearch] = useState(query.search ?? '')
  if (syncedSearch !== (query.search ?? '')) {
    setSyncedSearch(query.search ?? '')
    setSearchText(query.search ?? '')
  }
  const debouncedSearch = useDebouncedValue(searchText.trim(), 300)
  useEffect(() => {
    if (debouncedSearch !== (query.search ?? '')) setSearch(debouncedSearch)
    // Only push when the debounced text changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const { data: categories } = useAsync(
    () => categoriesApi.byKind(kind).then((list) => list.filter((category) => category.slug !== 'accessories')),
    [kind],
  )

  const api = kind === 'product' ? productsApi : accessoriesApi
  const { data, loading, error, reload } = useAsync<{
    items: CatalogItem[]
    facets: Record<FilterKey, FacetOption[]>
  }>(() => api.query(query, lang, filterKeys), [kind, query, lang])

  const categoryName = (slug: string) => l(categories?.find((category) => category.slug === slug)?.name)
  const activeCategory = categories?.find((category) => category.slug === query.category)
  const activeFilters = filterKeys.flatMap((key) => (query.filters?.[key] ?? []).map((value) => ({ key, value })))

  const filterPanel = (
    <div className="space-y-8">
      {filterKeys.map((key) => {
        const options = data?.facets[key] ?? []
        if (!options.length) return null
        const selected = query.filters?.[key] ?? []
        return (
          <fieldset key={key}>
            <legend className="eyebrow mb-4 text-ink">{t.catalog.filterGroups[key]}</legend>
            <div className={cn('flex flex-wrap gap-2', (key === 'application' || key === 'material') && 'flex-col items-stretch')}>
              {options.map((option) => {
                const checked = selected.includes(option.value)
                const swatch = key === 'color' ? COLOR_SWATCHES[option.value] : undefined
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleFilter(key, option.value)}
                    className={cn(
                      'flex items-center gap-2 border px-3 py-2 text-start text-xs transition-colors',
                      checked ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink/50',
                    )}
                  >
                    {swatch && (
                      <span className="size-3 shrink-0 border border-ink/15" style={{ backgroundColor: swatch }} aria-hidden />
                    )}
                    <span className="flex-1">{filterOptionLabel(t, key, option.value)}</span>
                    <span className={cn('tabular-nums', checked ? 'text-white/60' : 'text-stone')}>{option.count}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>
        )
      })}
    </div>
  )

  return (
    <>
      <PageHeader
        eyebrow={copy.eyebrow}
        title={activeCategory ? l(activeCategory.name) : copy.title}
        intro={activeCategory ? l(activeCategory.description) : copy.intro}
        crumbs={[
          {
            label: kind === 'product' ? t.nav.products : t.nav.accessories,
            to: activeCategory ? (kind === 'product' ? paths.products : paths.accessories) : undefined,
          },
          ...(activeCategory ? [{ label: l(activeCategory.name) }] : []),
        ]}
      />

      {/* Category navigation + toolbar */}
      <div className="sticky top-16 z-30 border-b border-line bg-paper/98">
        <div className="container-x flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:gap-6">
          <nav aria-label={t.catalog.filterGroups.category} className="-mx-5 overflow-x-auto px-5 scrollbar-none lg:mx-0 lg:flex-1 lg:px-0">
            <ul className="flex gap-1 whitespace-nowrap">
              {[{ slug: '', name: t.catalog.allCategories }, ...(categories ?? []).map((c) => ({ slug: c.slug, name: l(c.name) }))].map(
                (category) => {
                  const active = (query.category ?? '') === category.slug
                  return (
                    <li key={category.slug || 'all'}>
                      <button
                        type="button"
                        onClick={() => setCategory(category.slug || null)}
                        aria-pressed={active}
                        className={cn(
                          'h-9 px-3.5 text-[0.8125rem] transition-colors',
                          active ? 'bg-ink text-white' : 'text-ink/70 hover:bg-mist hover:text-ink',
                        )}
                      >
                        {category.name}
                      </button>
                    </li>
                  )
                },
              )}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <label className="relative flex-1 lg:w-64 lg:flex-none">
              <span className="sr-only">{t.common.search}</span>
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-stone" aria-hidden />
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                className="field-input h-9 ps-9"
              />
            </label>
            <label className="relative">
              <span className="sr-only">{t.common.sortBy}</span>
              <select
                value={query.sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="field-input h-9 w-auto appearance-none pe-8 text-xs"
              >
                {SORTS.map((sort) => (
                  <option key={sort} value={sort}>
                    {t.catalog.sort[sort]}
                  </option>
                ))}
              </select>
              <SlidersHorizontal className="pointer-events-none absolute end-2.5 top-1/2 size-3.5 -translate-y-1/2 text-stone" aria-hidden />
            </label>
            <Button
              variant="outline"
              size="sm"
              className="h-9 lg:hidden"
              onClick={() => setFiltersOpen(true)}
              icon={<SlidersHorizontal className="size-4" aria-hidden />}
            >
              {t.catalog.showFilters}
              {activeCount > 0 && ` (${activeCount})`}
            </Button>
          </div>
        </div>
      </div>

      <section className="container-x grid gap-10 py-10 lg:grid-cols-12 lg:py-14">
        <aside className="hidden lg:col-span-3 lg:block" aria-label={t.common.filters}>
          <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto pe-2 pb-8">{filterPanel}</div>
        </aside>

        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-center gap-2 border-b border-line pb-4">
            <p className="me-auto text-sm text-stone" aria-live="polite">
              {data ? f(t.common.results, { count: data.items.length }) : t.common.loading}
            </p>
            {activeFilters.map(({ key, value }) => (
              <button
                key={`${key}-${value}`}
                type="button"
                onClick={() => toggleFilter(key, value)}
                className="flex items-center gap-1.5 border border-line bg-white px-2.5 py-1 text-xs text-ink hover:border-ink"
              >
                {filterOptionLabel(t, key, value)}
                <X className="size-3" aria-label={t.common.remove} />
              </button>
            ))}
            {(activeFilters.length > 0 || query.search) && (
              <button type="button" onClick={clearFilters} className="text-xs text-steel underline-offset-4 hover:underline">
                {t.common.clearAll}
              </button>
            )}
          </div>

          {error ? (
            <ErrorState onRetry={reload} className="mt-10" />
          ) : !data ? (
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <CatalogCardSkeleton key={index} />
              ))}
            </div>
          ) : data.items.length === 0 ? (
            <EmptyState
              className="mt-10"
              title={t.catalog.emptyTitle}
              body={t.catalog.emptyBody}
              action={
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  {t.catalog.resetFilters}
                </Button>
              }
            />
          ) : (
            <div
              className={cn(
                'mt-10 grid gap-x-6 gap-y-12 transition-opacity duration-300 sm:grid-cols-2 xl:grid-cols-3',
                loading && 'opacity-50',
              )}
            >
              {data.items.map((item, index) => (
                <Reveal key={item.id} delay={(index % 3) * 0.05} offset={16} className="h-full">
                  <CatalogCard item={item} categoryLabel={categoryName(item.category)} priority={index < 3} className="h-full" />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title={t.common.filters}
        variant="drawer"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              {t.catalog.resetFilters}
            </Button>
            <Button size="sm" onClick={() => setFiltersOpen(false)}>
              {t.catalog.applyFilters}
              {data && ` (${data.items.length})`}
            </Button>
          </>
        }
      >
        {filterPanel}
      </Modal>
    </>
  )
}
