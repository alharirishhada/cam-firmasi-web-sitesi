import type { QuoteStatus } from '@/types'
import type { BadgeTone } from './AdminUi'

export const QUOTE_STATUSES: QuoteStatus[] = ['new', 'reviewing', 'quoted', 'won', 'closed']

export const QUOTE_TONES: Record<QuoteStatus, BadgeTone> = {
  new: 'info',
  reviewing: 'warning',
  quoted: 'accent',
  won: 'success',
  closed: 'neutral',
}
