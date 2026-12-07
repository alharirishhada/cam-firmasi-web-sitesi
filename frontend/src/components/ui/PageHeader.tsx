import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Breadcrumbs, type Crumb } from './Breadcrumbs'
import { Img } from './Img'

interface PageHeaderProps {
  eyebrow: string
  title: string
  intro?: string
  crumbs: Crumb[]
  image?: string
  children?: ReactNode
}

const ease = [0.22, 1, 0.36, 1] as const

/** Inner-page masthead. With an image it renders a dark photographic banner. */
export function PageHeader({ eyebrow, title, intro, crumbs, image, children }: PageHeaderProps) {
  const dark = Boolean(image)

  return (
    <header className={cn('relative overflow-hidden', dark ? 'bg-ink text-white' : 'border-b border-line bg-paper')}>
      {image && (
        <div className="absolute inset-0" aria-hidden>
          <Img src={image} alt="" priority width={1920} wrapperClassName="size-full" className="opacity-55" />
          <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/50 to-ink/30" />
        </div>
      )}
      <div className={cn('container-x relative pb-14 lg:pb-20', dark ? 'pt-36 lg:pt-48' : 'pt-32 lg:pt-40')}>
        <Breadcrumbs items={crumbs} tone={dark ? 'light' : 'dark'} />
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
              className={cn('eyebrow', dark && 'text-white/60')}
            >
              {eyebrow}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.08, ease }}
              className="mt-5 text-display font-light text-balance"
            >
              {title}
            </motion.h1>
          </div>
          {intro && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease }}
              className={cn('text-base leading-relaxed lg:col-span-4', dark ? 'text-white/75' : 'text-stone')}
            >
              {intro}
            </motion.p>
          )}
        </div>
        {children}
      </div>
    </header>
  )
}
