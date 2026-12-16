import { AlertCircle, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n } from '@/hooks/useI18n'
import { cn } from '@/utils/cn'
import { Button } from './Button'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse bg-mist', className)} aria-hidden />
}

export function EmptyState({
  title,
  body,
  action,
  icon,
  className,
  as: Heading = 'h3',
}: {
  title: string
  body?: string
  action?: ReactNode
  icon?: ReactNode
  className?: string
  /** Use 'h1' when the empty state replaces a whole page (e.g. "not found"). */
  as?: 'h1' | 'h2' | 'h3'
}) {
  return (
    <div className={cn('flex flex-col items-center border border-dashed border-line px-6 py-16 text-center', className)}>
      <span className="flex size-12 items-center justify-center border border-line bg-white text-stone">
        {icon ?? <SearchX className="size-5" aria-hidden />}
      </span>
      <Heading className="mt-6 text-lg font-medium text-ink">{title}</Heading>
      {body && <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone">{body}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  )
}

export function ErrorState({ onRetry, className }: { onRetry?: () => void; className?: string }) {
  const { t } = useI18n()
  return (
    <EmptyState
      className={className}
      icon={<AlertCircle className="size-5 text-danger" aria-hidden />}
      title={t.common.errorTitle}
      body={t.common.errorBody}
      action={
        onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            {t.common.retry}
          </Button>
        )
      }
    />
  )
}

export function PageLoader() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status">
      <span className="h-px w-24 overflow-hidden bg-line">
        <span className="block h-full w-1/3 animate-[loader_1.1s_ease-in-out_infinite] bg-ink" />
      </span>
      <span className="sr-only">{t.common.loading}</span>
    </div>
  )
}
