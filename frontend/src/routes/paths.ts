import type { CatalogItem } from '@/types'

/** Central route map so links never drift from the router configuration. */
export const paths = {
  home: '/',
  products: '/products',
  product: (slug: string) => `/products/${slug}`,
  accessories: '/accessories',
  accessory: (slug: string) => `/accessories/${slug}`,
  services: '/services',
  projects: '/projects',
  project: (slug: string) => `/projects/${slug}`,
  about: '/about',
  contact: '/contact',
  faq: '/faq',
  quote: '/quote',
  quoteList: '/quote-list',
  admin: '/admin',
} as const

export type NavKey = 'home' | 'products' | 'accessories' | 'services' | 'projects' | 'about' | 'contact'

export const mainNav: { key: NavKey; to: string }[] = [
  { key: 'home', to: paths.home },
  { key: 'products', to: paths.products },
  { key: 'accessories', to: paths.accessories },
  { key: 'services', to: paths.services },
  { key: 'projects', to: paths.projects },
  { key: 'about', to: paths.about },
  { key: 'contact', to: paths.contact },
]

export function catalogItemPath(item: Pick<CatalogItem, 'kind' | 'slug'>) {
  return item.kind === 'product' ? paths.product(item.slug) : paths.accessory(item.slug)
}
