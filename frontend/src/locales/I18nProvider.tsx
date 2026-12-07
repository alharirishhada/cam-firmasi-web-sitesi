import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Language } from '@/types'
import { interpolate, localize } from '@/utils/format'
import { storage } from '@/utils/storage'
import { I18nContext, type I18nContextValue } from './context'
import { DEFAULT_LANGUAGE, dictionaries, isLanguage, LANGUAGES } from './index'

const STORAGE_KEY = 'vitrea.lang'

function initialLanguage(): Language {
  const stored = storage.get<string>(STORAGE_KEY)
  if (isLanguage(stored)) return stored
  const browser = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : ''
  return isLanguage(browser) ? browser : DEFAULT_LANGUAGE
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(initialLanguage)
  const dir = LANGUAGES.find((item) => item.code === lang)?.dir ?? 'ltr'

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = dir
  }, [lang, dir])

  const setLang = useCallback((next: Language) => {
    setLangState(next)
    storage.set(STORAGE_KEY, next)
  }, [])

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      dir,
      t: dictionaries[lang],
      setLang,
      l: (text) => localize(text, lang),
      f: interpolate,
    }),
    [lang, dir, setLang],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
