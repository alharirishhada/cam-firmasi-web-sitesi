import type { SiteContent, SiteSettings } from '@/types'
import { nowIso } from '@/utils/id'
import { apiRequest, isApiEnabled } from './apiClient'
import { delay, mockDb } from './mockDb'

function createSingletonApi<T extends SiteContent | SiteSettings>(table: 'content' | 'settings', endpoint: string) {
  return {
    get(): Promise<T> {
      if (isApiEnabled) return apiRequest<T>(endpoint)
      return delay(mockDb.read(table) as T, 0)
    },
    update(value: T): Promise<T> {
      if (isApiEnabled) return apiRequest<T>(endpoint, { method: 'PUT', body: value })
      const next = { ...value, updatedAt: nowIso() }
      mockDb.write(table, next as never)
      return delay(next)
    },
  }
}

export const contentApi = createSingletonApi<SiteContent>('content', '/content')
export const settingsApi = createSingletonApi<SiteSettings>('settings', '/settings')

/** Restores every mock collection to its seed data (demo mode only). */
export function resetDemoData() {
  mockDb.reset()
}
