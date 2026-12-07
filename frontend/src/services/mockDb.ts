import { accessorySeed } from '@/data/accessories'
import { categorySeed } from '@/data/categories'
import { messageSeed, quoteSeed } from '@/data/inbox'
import { productSeed } from '@/data/products'
import { projectSeed } from '@/data/projects'
import { serviceSeed } from '@/data/services'
import { contentSeed, settingsSeed } from '@/data/site'
import type {
  Accessory,
  Category,
  ContactMessage,
  Product,
  Project,
  QuoteRequest,
  Service,
  SiteContent,
  SiteSettings,
} from '@/types'
import { storage } from '@/utils/storage'

/**
 * In-browser stand-in for the backend database. Seeded from `src/data`,
 * persisted to localStorage so admin edits and submitted forms survive reloads.
 */
interface Tables {
  products: Product[]
  accessories: Accessory[]
  categories: Category[]
  services: Service[]
  projects: Project[]
  quotes: QuoteRequest[]
  messages: ContactMessage[]
  content: SiteContent
  settings: SiteSettings
}

export type TableName = keyof Tables

const VERSION = 1
const key = (table: TableName) => `vitrea.db.v${VERSION}.${table}`

const seeds: { [K in TableName]: () => Tables[K] } = {
  products: () => structuredClone(productSeed),
  accessories: () => structuredClone(accessorySeed),
  categories: () => structuredClone(categorySeed),
  services: () => structuredClone(serviceSeed),
  projects: () => structuredClone(projectSeed),
  quotes: () => structuredClone(quoteSeed),
  messages: () => structuredClone(messageSeed),
  content: () => structuredClone(contentSeed),
  settings: () => structuredClone(settingsSeed),
}

const cache = new Map<TableName, unknown>()

export const mockDb = {
  read<K extends TableName>(table: K): Tables[K] {
    if (!cache.has(table)) cache.set(table, storage.get<Tables[K]>(key(table)) ?? seeds[table]())
    return structuredClone(cache.get(table) as Tables[K])
  },

  write<K extends TableName>(table: K, value: Tables[K]) {
    cache.set(table, structuredClone(value))
    storage.set(key(table), value)
  },

  reset() {
    cache.clear()
    ;(Object.keys(seeds) as TableName[]).forEach((table) => storage.remove(key(table)))
  },
}

const latency = Number(import.meta.env.VITE_MOCK_LATENCY ?? 350)

/** Simulates network latency so loading states are exercised in mock mode. */
export function delay<T>(value: T, ms = latency): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), Number.isFinite(ms) ? ms : 0))
}
