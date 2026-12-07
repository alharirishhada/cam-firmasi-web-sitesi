import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Img } from '@/components/ui/Img'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Skeleton } from '@/components/ui/States'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { categoriesApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import type { Category } from '@/types'
import { cn } from '@/utils/cn'

/** Asymmetric architectural grid: spans repeat every 8 tiles on large screens. */
const LAYOUT = [
  'lg:col-span-7 lg:row-span-2',
  'lg:col-span-5',
  'lg:col-span-5',
  'lg:col-span-4',
  'lg:col-span-4',
  'lg:col-span-4',
  'lg:col-span-6',
  'lg:col-span-6',
]

function categoryLink(category: Category) {
  return category.slug === 'accessories' ? paths.accessories : `${paths.products}?category=${category.slug}`
}

export function CategoryGrid() {
  const { t, l } = useI18n()
  const { data: categories, initialLoading } = useAsync(() => categoriesApi.byKind('product'), [])

  return (
    <section className="bg-paper py-20 lg:py-32" aria-labelledby="categories-title">
      <div className="container-x">
        <SectionHeader
          index="01"
          eyebrow={t.home.categories.eyebrow}
          title={t.home.categories.title}
          intro={t.home.categories.intro}
        />
        <div className="mt-14 grid auto-rows-[18rem] gap-3 sm:grid-cols-2 lg:mt-20 lg:grid-cols-12 lg:auto-rows-[17rem] lg:gap-4">
          {initialLoading &&
            LAYOUT.map((span, index) => <Skeleton key={index} className={cn(span, 'h-full')} />)}
          {(categories ?? []).map((category, index) => (
            <Reveal key={category.id} delay={(index % 3) * 0.08} className={cn(LAYOUT[index % LAYOUT.length], 'h-full')}>
              <Link
                to={categoryLink(category)}
                className="group relative flex h-full flex-col justify-end overflow-hidden bg-ink p-6 text-white lg:p-8"
              >
                <Img
                  src={category.image}
                  alt=""
                  width={index === 0 ? 1400 : 900}
                  sizes={index === 0 ? '(min-width: 1024px) 58vw, 100vw' : '(min-width: 1024px) 40vw, 50vw'}
                  wrapperClassName="absolute inset-0"
                  className="transition-transform duration-[1.6s] ease-architect group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/20 to-transparent" aria-hidden />
                <span className="absolute start-6 top-6 text-xs tabular-nums text-white/70 lg:start-8 lg:top-8">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="absolute end-6 top-6 flex size-10 items-center justify-center border border-white/30 transition-colors duration-500 group-hover:border-white group-hover:bg-white group-hover:text-ink lg:end-8 lg:top-8">
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
                </span>
                <span className="relative">
                  <span className={cn('block font-light', index === 0 ? 'text-3xl lg:text-4xl' : 'text-2xl')}>
                    {l(category.name)}
                  </span>
                  <span className="mt-2 block max-w-sm text-sm leading-relaxed text-white/70 lg:translate-y-2 lg:opacity-0 lg:transition-all lg:duration-500 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
                    {l(category.description)}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
