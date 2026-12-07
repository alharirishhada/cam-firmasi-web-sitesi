import { createContext } from 'react'
import type { SiteContent, SiteSettings } from '@/types'

export interface SiteDataContextValue {
  settings: SiteSettings
  content: SiteContent
  refresh: () => void
}

export const SiteDataContext = createContext<SiteDataContextValue | null>(null)
