import type { Dictionary } from '@/locales'
import type { FilterKey } from '@/services/catalogQuery'

type OptionGroup = 'colors' | 'finishes' | 'applications' | 'materials' | 'edges' | 'customizations'

/** Translates an option key (e.g. "low-iron") from a dictionary group, falling back to the raw key. */
export function optionText(t: Dictionary, group: OptionGroup, value: string): string {
  return (t.options[group] as Record<string, string>)[value] ?? value
}

export function filterOptionLabel(t: Dictionary, key: FilterKey, value: string): string {
  switch (key) {
    case 'thickness':
    case 'glassThickness':
      return `${value} ${t.common.mm}`
    case 'color':
      return optionText(t, 'colors', value)
    case 'finish':
      return optionText(t, 'finishes', value)
    case 'application':
      return optionText(t, 'applications', value)
    case 'material':
      return optionText(t, 'materials', value)
  }
}

/** Swatch colours used to preview glass tints in filters and product pages. */
export const COLOR_SWATCHES: Record<string, string> = {
  clear: '#dfe9ec',
  'low-iron': '#f2f7f8',
  bronze: '#8a6f55',
  grey: '#6f7579',
  blue: '#5d7f99',
  green: '#7f9e8a',
  white: '#f4f3ef',
  black: '#1f1f1f',
  silver: '#c7cbcd',
}
