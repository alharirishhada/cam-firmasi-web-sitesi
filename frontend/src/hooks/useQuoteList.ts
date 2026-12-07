import { useContext } from 'react'
import { QuoteListContext } from '@/features/quote/context'

export function useQuoteList() {
  const context = useContext(QuoteListContext)
  if (!context) throw new Error('useQuoteList must be used inside <QuoteListProvider>')
  return context
}
