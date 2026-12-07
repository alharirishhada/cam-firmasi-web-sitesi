import { Link } from 'react-router-dom'
import { useI18n } from '@/hooks/useI18n'
import { cn } from '@/utils/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden fill="none">
      <rect x="0.75" y="0.75" width="30.5" height="30.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 7h14v18H9z" stroke="currentColor" strokeWidth="1.25" />
      <path d="M12 22 21 10" stroke="currentColor" strokeWidth="1.25" className="text-steel-light" />
    </svg>
  )
}

export function Logo({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  const { t } = useI18n()
  return (
    <Link
      to="/"
      className={cn('flex items-center gap-3', tone === 'light' ? 'text-white' : 'text-ink', className)}
      aria-label={`${t.meta.siteName} — ${t.common.home}`}
    >
      <LogoMark />
      <span className="flex flex-col leading-none" dir="ltr">
        <span className="text-[0.95rem] font-semibold tracking-[0.32em]">VITREA</span>
        <span className={cn('mt-1 text-[0.55rem] tracking-[0.34em] uppercase', tone === 'light' ? 'text-white/60' : 'text-stone')}>
          Glass Works
        </span>
      </span>
    </Link>
  )
}
