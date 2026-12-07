import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/hooks/useI18n'
import { cn } from '@/utils/cn'

export interface Crumb {
  label: string
  to?: string
}

export function Breadcrumbs({ items, tone = 'dark' }: { items: Crumb[]; tone?: 'dark' | 'light' }) {
  const { t } = useI18n()
  const all: Crumb[] = [{ label: t.common.home, to: '/' }, ...items]

  return (
    <nav aria-label="Breadcrumb">
      <ol className={cn('flex flex-wrap items-center gap-1.5 text-xs', tone === 'light' ? 'text-white/60' : 'text-stone')}>
        {all.map((crumb, index) => {
          const last = index === all.length - 1
          return (
            <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
              {crumb.to && !last ? (
                <Link to={crumb.to} className={cn('transition-colors', tone === 'light' ? 'hover:text-white' : 'hover:text-ink')}>
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className={tone === 'light' ? 'text-white' : 'text-ink'}>
                  {crumb.label}
                </span>
              )}
              {!last && <ChevronRight className="size-3 rtl:-scale-x-100" aria-hidden />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
