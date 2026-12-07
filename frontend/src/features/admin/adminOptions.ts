import type { Dictionary } from '@/locales'
import type { Category, PublishStatus } from '@/types'

type OptionGroup = keyof Dictionary['options']

/** Select/multiselect options from a translated option group. */
export function dictionaryOptions(t: Dictionary, group: OptionGroup, keys?: string[]) {
  const labels = t.options[group] as Record<string, string>
  return (keys ?? Object.keys(labels)).map((value) => ({ value, label: labels[value] ?? value }))
}

export function statusOptions(t: Dictionary): { value: PublishStatus; label: string }[] {
  return [
    { value: 'published', label: t.admin.common.published },
    { value: 'draft', label: t.admin.common.draft },
  ]
}

export function categoryOptions(categories: Category[] | undefined, pick: (category: Category) => string) {
  return (categories ?? []).map((category) => ({ value: category.slug, label: pick(category) }))
}

export const GLASS_FINISHES = ['polished', 'acid-etched', 'sandblasted', 'back-painted', 'patterned', 'reflective', 'low-e', 'fluted', 'digital-print', 'antique']
export const HARDWARE_FINISHES = ['satin-stainless', 'polished-chrome', 'matte-black', 'brushed-brass', 'anodised-silver', 'powder-white']
