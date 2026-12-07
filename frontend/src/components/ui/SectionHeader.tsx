import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Reveal } from './Reveal'

interface SectionHeaderProps {
  index?: string
  eyebrow: string
  title: string
  intro?: string
  action?: ReactNode
  tone?: 'dark' | 'light'
  className?: string
  /** Heading level for document outline. */
  level?: 'h1' | 'h2'
}

/** Editorial section heading: numbered eyebrow, large title, optional intro and action. */
export function SectionHeader({
  index,
  eyebrow,
  title,
  intro,
  action,
  tone = 'dark',
  className,
  level: Heading = 'h2',
}: SectionHeaderProps) {
  const light = tone === 'light'
  return (
    <Reveal className={cn('grid gap-8 lg:grid-cols-12 lg:items-end', className)}>
      <div className="lg:col-span-7">
        <p className={cn('eyebrow flex items-center gap-3', light && 'text-white/60')}>
          {index && <span className={cn('tabular-nums', light ? 'text-white' : 'text-ink')}>{index}</span>}
          {index && <span className={cn('h-px w-8', light ? 'bg-white/30' : 'bg-ink/20')} aria-hidden />}
          <span>{eyebrow}</span>
        </p>
        <Heading
          className={cn('mt-5 text-headline font-light text-balance', light ? 'text-white' : 'text-ink')}
        >
          {title}
        </Heading>
      </div>
      {(intro || action) && (
        <div className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9 lg:items-start">
          {intro && <p className={cn('text-base leading-relaxed', light ? 'text-white/70' : 'text-stone')}>{intro}</p>}
          {action}
        </div>
      )}
    </Reveal>
  )
}
