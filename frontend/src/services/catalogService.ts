import type { Accessory, CatalogItem, CatalogQuery, Language, Product } from '@/types'
import { catalogFacets, queryCatalog, type FilterKey } from './catalogQuery'
import { createCollectionApi } from './collection'

/**
 * Catalog access. The catalog is small enough to filter on the client, so the
 * same filtering code runs whether items come from the API or the mock DB.
 */
function createCatalogApi<T extends CatalogItem>(table: 'products' | 'accessories', endpoint: string, prefix: string) {
  const collection = createCollectionApi<T>(table, endpoint, prefix)

  const published = async () => (await collection.list()).filter((item) => item.status === 'published')

  return {
    ...collection,

    async query(query: CatalogQuery, lang: Language, facetKeys: FilterKey[]) {
      const items = await published()
      return {
        items: queryCatalog(items, query, lang),
        facets: catalogFacets(items, query, facetKeys),
      }
    },

    async bySlug(slug: string): Promise<T | null> {
      return (await published()).find((item) => item.slug === slug) ?? null
    },

    async bySlugs(slugs: string[]): Promise<T[]> {
      const items = await published()
      return slugs.map((slug) => items.find((item) => item.slug === slug)).filter((item): item is Awaited<T> => !!item)
    },

    async featured(limit = 6): Promise<T[]> {
      return (await published()).filter((item) => item.featured).slice(0, limit)
    },

    async related(item: T, limit = 4): Promise<T[]> {
      const items = (await published()).filter((other) => other.id !== item.id)
      const sameCategory = items.filter((other) => other.category === item.category)
      const others = items.filter((other) => other.category !== item.category && other.featured)
      return [...sameCategory, ...others].slice(0, limit)
    },
  }
}

export const productsApi = createCatalogApi<Product>('products', '/products', 'prd-')
export const accessoriesApi = createCatalogApi<Accessory>('accessories', '/accessories', 'acc-')
