import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { FilterKey } from '@/services/catalogQuery'
import type { CatalogQuery, SortOption } from '@/types'

const SORTS: SortOption[] = ['featured', 'name-asc', 'name-desc', 'newest']

/** Catalog state lives in the URL so filtered views are shareable and survive reloads. */
export function useCatalogParams(filterKeys: FilterKey[]) {
  const [params, setParams] = useSearchParams()

  const query = useMemo<CatalogQuery>(() => {
    const sortParam = params.get('sort') as SortOption | null
    const filters: Record<string, string[]> = {}
    for (const key of filterKeys) {
      const values = params.get(key)?.split(',').filter(Boolean)
      if (values?.length) filters[key] = values
    }
    return {
      category: params.get('category') ?? undefined,
      search: params.get('q') ?? '',
      sort: sortParam && SORTS.includes(sortParam) ? sortParam : 'featured',
      filters,
    }
  }, [params, filterKeys])

  const update = useCallback(
    (mutate: (next: URLSearchParams) => void) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          mutate(next)
          return next
        },
        { replace: true, preventScrollReset: true },
      )
    },
    [setParams],
  )

  const setCategory = (category: string | null) =>
    update((next) => (category ? next.set('category', category) : next.delete('category')))

  const setSearch = (search: string) => update((next) => (search ? next.set('q', search) : next.delete('q')))

  const setSort = (sort: SortOption) => update((next) => (sort === 'featured' ? next.delete('sort') : next.set('sort', sort)))

  const toggleFilter = (key: FilterKey, value: string) =>
    update((next) => {
      const values = new Set(next.get(key)?.split(',').filter(Boolean))
      if (values.has(value)) values.delete(value)
      else values.add(value)
      if (values.size) next.set(key, [...values].join(','))
      else next.delete(key)
    })

  const clearFilters = () =>
    update((next) => {
      filterKeys.forEach((key) => next.delete(key))
      next.delete('q')
    })

  const activeCount = Object.values(query.filters ?? {}).reduce((sum, values) => sum + values.length, 0)

  return { query, setCategory, setSearch, setSort, toggleFilter, clearFilters, activeCount }
}
