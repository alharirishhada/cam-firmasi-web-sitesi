import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { QuoteListItem } from '@/types'
import { storage } from '@/utils/storage'
import { QuoteListContext, type QuoteListContextValue } from './context'

const STORAGE_KEY = 'vitrea.quoteList'

/** The "cart" of a made-to-order business: products saved for a combined quote request. */
export function QuoteListProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuoteListItem[]>(() => storage.get<QuoteListItem[]>(STORAGE_KEY) ?? [])

  useEffect(() => {
    storage.set(STORAGE_KEY, items)
  }, [items])

  const add = useCallback<QuoteListContextValue['add']>((item, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((entry) => entry.slug === item.slug && entry.kind === item.kind)
      if (existing) {
        return current.map((entry) => (entry === existing ? { ...entry, quantity: entry.quantity + quantity } : entry))
      }
      return [
        ...current,
        {
          id: `${item.kind}-${item.slug}`,
          kind: item.kind,
          slug: item.slug,
          name: item.name,
          image: item.images[0] ?? '',
          quantity,
          note: '',
        },
      ]
    })
  }, [])

  const update = useCallback<QuoteListContextValue['update']>((id, patch) => {
    setItems((current) => current.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)))
  }, [])

  const remove = useCallback((id: string) => setItems((current) => current.filter((entry) => entry.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<QuoteListContextValue>(
    () => ({
      items,
      count: items.reduce((sum, entry) => sum + entry.quantity, 0),
      add,
      update,
      remove,
      clear,
      has: (slug) => items.some((entry) => entry.slug === slug),
    }),
    [items, add, update, remove, clear],
  )

  return <QuoteListContext.Provider value={value}>{children}</QuoteListContext.Provider>
}
