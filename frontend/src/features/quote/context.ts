import { createContext } from 'react'
import type { CatalogItem, QuoteListItem } from '@/types'

export interface QuoteListContextValue {
  items: QuoteListItem[]
  count: number
  add: (item: CatalogItem, quantity?: number) => void
  update: (id: string, patch: Partial<Pick<QuoteListItem, 'quantity' | 'note'>>) => void
  remove: (id: string) => void
  clear: () => void
  has: (slug: string) => boolean
}

export const QuoteListContext = createContext<QuoteListContextValue | null>(null)
