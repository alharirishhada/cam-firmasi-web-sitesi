import type { Language } from '@/types'
import ar from './ar'
import en, { type Dictionary } from './en'
import tr from './tr'

export type { Dictionary }

export const dictionaries: Record<Language, Dictionary> = { en, tr, ar }

export const LANGUAGES: { code: Language; label: string; short: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'tr', label: 'Türkçe', short: 'TR', dir: 'ltr' },
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
]

export const DEFAULT_LANGUAGE: Language = 'en'

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'tr' || value === 'ar'
}
