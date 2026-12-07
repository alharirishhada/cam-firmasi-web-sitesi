import { useState } from 'react'
import { useI18n } from '@/hooks/useI18n'
import type { QuoteRequest } from '@/types'
import { cn } from '@/utils/cn'
import { AdminCard } from './AdminUi'

const LOCALES = { en: 'en-GB', tr: 'tr-TR', ar: 'ar' } as const

/** Single-series monthly bar chart (steel accent), with hover tooltips and a table view. */
export function QuotesChart({ quotes }: { quotes: QuoteRequest[] }) {
  const { t, lang } = useI18n()
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const [hovered, setHovered] = useState<number | null>(null)

  const now = new Date()
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    const count = quotes.filter((quote) => {
      const created = new Date(quote.createdAt)
      return created.getFullYear() === date.getFullYear() && created.getMonth() === date.getMonth()
    }).length
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      short: new Intl.DateTimeFormat(LOCALES[lang], { month: 'short' }).format(date),
      long: new Intl.DateTimeFormat(LOCALES[lang], { month: 'long', year: 'numeric' }).format(date),
      count,
    }
  })

  const max = Math.max(4, ...months.map((month) => month.count))
  const ceiling = Math.ceil(max / 4) * 4
  const ticks = [ceiling, ceiling / 2, 0]

  return (
    <AdminCard
      title={t.admin.dashboard.chartTitle}
      actions={
        <button
          type="button"
          onClick={() => setView(view === 'chart' ? 'table' : 'chart')}
          className="text-xs text-steel hover:underline"
        >
          {view === 'chart' ? t.admin.dashboard.chartTable : t.admin.dashboard.chartChart}
        </button>
      }
    >
      {view === 'chart' ? (
        <div className="p-5">
          <div className="flex gap-3">
            <div className="flex h-48 flex-col justify-between pb-0 text-[0.625rem] text-stone tabular-nums" aria-hidden>
              {ticks.map((tick) => (
                <span key={tick} className="-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0">
                  {tick}
                </span>
              ))}
            </div>
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden>
                <span className="border-t border-dashed border-line" />
                <span className="border-t border-dashed border-line" />
                <span className="border-t border-ink/20" />
              </div>
              <ul className="relative flex h-48 items-end gap-0.5" role="list" aria-label={t.admin.dashboard.chartTitle}>
                {months.map((month, index) => (
                  <li
                    key={month.key}
                    className="relative flex h-full flex-1 items-end justify-center"
                    onMouseEnter={() => setHovered(index)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(index)}
                    onBlur={() => setHovered(null)}
                    tabIndex={0}
                    aria-label={`${month.long}: ${month.count}`}
                  >
                    <span
                      className={cn(
                        'block w-full max-w-10 rounded-t-[4px] transition-colors',
                        hovered === index ? 'bg-steel-dark' : 'bg-steel',
                      )}
                      style={{ height: `${(month.count / ceiling) * 100}%`, minHeight: month.count ? 2 : 0 }}
                    />
                    {hovered === index && (
                      <span className="absolute bottom-full z-10 mb-2 border border-line bg-white px-3 py-2 text-xs whitespace-nowrap shadow-[0_8px_24px_-12px_rgba(24,24,24,0.3)]">
                        <span className="block text-stone">{month.long}</span>
                        <span className="mt-0.5 block font-medium text-ink tabular-nums">
                          {month.count} {t.admin.dashboard.requests}
                        </span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-0.5" aria-hidden>
                {months.map((month) => (
                  <span key={month.key} className="flex-1 text-center text-[0.6875rem] text-stone">
                    {month.short}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-stone">
              <th scope="col" className="px-5 py-3 text-start font-medium">
                {t.admin.dashboard.month}
              </th>
              <th scope="col" className="px-5 py-3 text-end font-medium">
                {t.admin.dashboard.requests}
              </th>
            </tr>
          </thead>
          <tbody>
            {months.map((month) => (
              <tr key={month.key} className="border-b border-line last:border-0">
                <td className="px-5 py-2.5 text-ink">{month.long}</td>
                <td className="px-5 py-2.5 text-end text-ink tabular-nums">{month.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AdminCard>
  )
}
