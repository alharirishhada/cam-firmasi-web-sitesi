import { createContext } from 'react'
import type { Language, LocalizedText } from '@/types'
import type { Dictionary } from './index'

export interface I18nContextValue {
  lang: Language
  dir: 'ltr' | 'rtl'
  t: Dictionary
  setLang: (lang: Language) => void
  /** Picks the current language from a localized value. */
  l: (text: LocalizedText | undefined) => string
  /** Interpolates `{placeholders}` in a translated template. */
  f: (template: string, values: Record<string, string | number>) => string
}

export const I18nContext = createContext<I18nContextValue | null>(null)
