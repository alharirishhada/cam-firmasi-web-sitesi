import { useContext } from 'react'
import { SiteDataContext } from '@/features/site/context'

export function useSiteData() {
  const context = useContext(SiteDataContext)
  if (!context) throw new Error('useSiteData must be used inside <SiteDataProvider>')
  return context
}
