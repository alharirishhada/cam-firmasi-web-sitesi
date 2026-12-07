import type { LocalizedText } from '@/types'

/** Shorthand for authoring localized seed content. */
export const t3 = (en: string, tr: string, ar: string): LocalizedText => ({ en, tr, ar })

export const seedDate = (daysAgo: number, hour = 10) => {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, 12, 0, 0)
  return date.toISOString()
}

export const seedMeta = (id: string, daysAgo = 120) => ({
  id,
  createdAt: seedDate(daysAgo),
  updatedAt: seedDate(Math.max(0, daysAgo - 20)),
})
