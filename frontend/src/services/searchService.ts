import type { Accessory, Product, Project, Service } from '@/types'
import { matchesSearch } from './catalogQuery'
import { accessoriesApi, productsApi } from './catalogService'
import { projectsApi, servicesApi } from './contentService'

export interface SearchResults {
  products: Product[]
  accessories: Accessory[]
  projects: Project[]
  services: Service[]
}

const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

const textMatches = (values: string[], query: string) => {
  const needle = normalize(query.trim())
  return values.some((value) => normalize(value).includes(needle))
}

/** Site-wide search across catalog, portfolio and services. */
export async function searchSite(query: string, limit = 4): Promise<SearchResults> {
  const [products, accessories, projects, services] = await Promise.all([
    productsApi.list(),
    accessoriesApi.list(),
    projectsApi.published(),
    servicesApi.published(),
  ])

  return {
    products: products.filter((p) => p.status === 'published' && matchesSearch(p, query)).slice(0, limit),
    accessories: accessories.filter((a) => a.status === 'published' && matchesSearch(a, query)).slice(0, limit),
    projects: projects
      .filter((p) => textMatches([...Object.values(p.title), ...Object.values(p.location), p.category], query))
      .slice(0, limit),
    services: services
      .filter((s) => textMatches([...Object.values(s.name), ...Object.values(s.summary)], query))
      .slice(0, limit),
  }
}
