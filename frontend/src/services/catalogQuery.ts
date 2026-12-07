import type { CatalogItem, CatalogQuery, Language } from '@/types'

export type FilterKey = 'thickness' | 'color' | 'finish' | 'application' | 'material' | 'glassThickness'

export const PRODUCT_FILTERS: FilterKey[] = ['thickness', 'color', 'finish', 'application']
export const ACCESSORY_FILTERS: FilterKey[] = ['material', 'finish', 'glassThickness']

const accessors: Record<FilterKey, (item: CatalogItem) => string[]> = {
  thickness: (item) => (item.kind === 'product' ? item.thicknesses.map(String) : []),
  color: (item) => (item.kind === 'product' ? item.colors : []),
  finish: (item) => item.finishes,
  application: (item) => (item.kind === 'product' ? item.applications : []),
  material: (item) => (item.kind === 'accessory' ? item.materials : []),
  glassThickness: (item) => (item.kind === 'accessory' ? item.glassThicknesses.map(String) : []),
}

const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

export function matchesSearch(item: CatalogItem, search: string): boolean {
  const needle = normalize(search.trim())
  if (!needle) return true
  const haystack = [
    ...Object.values(item.name),
    ...Object.values(item.summary),
    item.sku,
    item.category,
  ]
  return haystack.some((value) => normalize(value).includes(needle))
}

/** Category + search narrowing, before facet filters are applied. */
function baseFilter<T extends CatalogItem>(items: T[], query: CatalogQuery): T[] {
  return items.filter(
    (item) =>
      item.status === 'published' &&
      (!query.category || item.category === query.category) &&
      matchesSearch(item, query.search ?? ''),
  )
}

export function queryCatalog<T extends CatalogItem>(items: T[], query: CatalogQuery, lang: Language): T[] {
  const filters = query.filters ?? {}
  const result = baseFilter(items, query).filter((item) =>
    Object.entries(filters).every(([key, values]) => {
      if (!values?.length) return true
      const itemValues = accessors[key as FilterKey]?.(item) ?? []
      return values.some((value) => itemValues.includes(value))
    }),
  )

  const byName = (a: T, b: T) => a.name[lang].localeCompare(b.name[lang], lang)
  switch (query.sort) {
    case 'name-asc':
      return result.sort(byName)
    case 'name-desc':
      return result.sort((a, b) => byName(b, a))
    case 'newest':
      return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    default:
      return result.sort((a, b) => Number(b.featured) - Number(a.featured) || byName(a, b))
  }
}

export interface FacetOption {
  value: string
  count: number
}

/** Available filter values (with counts) within the current category/search scope. */
export function catalogFacets(items: CatalogItem[], query: CatalogQuery, keys: FilterKey[]) {
  const scope = baseFilter(items, query)
  return Object.fromEntries(
    keys.map((key) => {
      const counts = new Map<string, number>()
      scope.forEach((item) => accessors[key](item).forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1)))
      const options: FacetOption[] = [...counts.entries()]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) =>
          key === 'thickness' || key === 'glassThickness' ? Number(a.value) - Number(b.value) : b.count - a.count,
        )
      return [key, options]
    }),
  ) as Record<FilterKey, FacetOption[]>
}
