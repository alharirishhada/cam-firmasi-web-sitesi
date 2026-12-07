import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { contentSeed, settingsSeed } from '@/data/site'
import { contentApi, settingsApi } from '@/services/siteService'
import type { SiteContent, SiteSettings } from '@/types'
import { SiteDataContext } from './context'

/** Loads company settings and editable copy once; admin screens call `refresh` after saving. */
export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(settingsSeed)
  const [content, setContent] = useState<SiteContent>(contentSeed)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([settingsApi.get(), contentApi.get()])
      .then(([nextSettings, nextContent]) => {
        if (!active) return
        setSettings(nextSettings)
        setContent(nextContent)
      })
      .catch(() => {
        // Keep the seed values when the API is unreachable.
      })
    return () => {
      active = false
    }
  }, [version])

  const refresh = useCallback(() => setVersion((v) => v + 1), [])
  const value = useMemo(() => ({ settings, content, refresh }), [settings, content, refresh])

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>
}
