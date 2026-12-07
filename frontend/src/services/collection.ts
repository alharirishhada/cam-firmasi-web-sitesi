import type { Entity } from '@/types'
import { createId, nowIso } from '@/utils/id'
import { apiRequest, isApiEnabled } from './apiClient'
import { delay, mockDb, type TableName } from './mockDb'

export type CollectionTable = Exclude<TableName, 'content' | 'settings'>
export type EntityInput<T extends Entity> = Omit<T, keyof Entity>

export interface CollectionApi<T extends Entity> {
  list(): Promise<T[]>
  get(id: string): Promise<T | null>
  create(input: EntityInput<T>): Promise<T>
  update(id: string, patch: Partial<EntityInput<T>>): Promise<T>
  remove(id: string): Promise<void>
}

/**
 * Generic CRUD access to one REST resource (`/products`, `/projects`, …),
 * backed by the mock database until `VITE_API_URL` is configured.
 */
export function createCollectionApi<T extends Entity>(
  table: CollectionTable,
  endpoint: string,
  idPrefix: string,
): CollectionApi<T> {
  const read = () => mockDb.read(table) as unknown as T[]
  const write = (rows: T[]) => mockDb.write(table, rows as never)

  if (isApiEnabled) {
    return {
      list: () => apiRequest<T[]>(endpoint),
      get: (id) => apiRequest<T>(`${endpoint}/${encodeURIComponent(id)}`),
      create: (input) => apiRequest<T>(endpoint, { method: 'POST', body: input }),
      update: (id, patch) => apiRequest<T>(`${endpoint}/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch }),
      remove: (id) => apiRequest<void>(`${endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    }
  }

  return {
    list: () => delay(read()),
    get: (id) => delay(read().find((row) => row.id === id) ?? null),
    create: (input) => {
      const timestamp = nowIso()
      const row = { ...input, id: createId(idPrefix), createdAt: timestamp, updatedAt: timestamp } as T
      write([row, ...read()])
      return delay(row)
    },
    update: (id, patch) => {
      const rows = read()
      const index = rows.findIndex((row) => row.id === id)
      if (index === -1) return Promise.reject(new Error(`Record ${id} not found`))
      rows[index] = { ...rows[index], ...patch, updatedAt: nowIso() }
      write(rows)
      return delay(rows[index])
    },
    remove: (id) => {
      write(read().filter((row) => row.id !== id))
      return delay(undefined)
    },
  }
}
