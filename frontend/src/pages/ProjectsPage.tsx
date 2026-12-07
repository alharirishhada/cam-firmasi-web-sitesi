import { useSearchParams } from 'react-router-dom'
import { QuoteCta } from '@/components/sections/QuoteCta'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { IMG } from '@/data/images'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { projectsApi } from '@/services/contentService'
import type { ProjectCategory } from '@/types'
import { cn } from '@/utils/cn'

const CATEGORIES: ProjectCategory[] = ['residential', 'commercial', 'office', 'interior']

/** Alternating wide/narrow rhythm, repeated every four projects. */
const RHYTHM = [
  { col: 'lg:col-span-7', aspect: 'aspect-[16/11]' },
  { col: 'lg:col-span-5 lg:mt-24', aspect: 'aspect-[4/5]' },
  { col: 'lg:col-span-5', aspect: 'aspect-[4/5]' },
  { col: 'lg:col-span-7 lg:mt-24', aspect: 'aspect-[16/11]' },
]

export function ProjectsPage() {
  const { t, l } = useI18n()
  useDocumentMeta(t.projects.title, t.projects.intro)
  const [params, setParams] = useSearchParams()
  const raw = params.get('category') as ProjectCategory | null
  const category = raw && CATEGORIES.includes(raw) ? raw : null

  const { data: projects, error, loading, reload } = useAsync(() => projectsApi.published(category), [category])

  const select = (next: ProjectCategory | null) =>
    setParams(next ? { category: next } : {}, { replace: true, preventScrollReset: true })

  return (
    <>
      <PageHeader
        eyebrow={t.projects.eyebrow}
        title={t.projects.title}
        intro={t.projects.intro}
        crumbs={[{ label: t.nav.projects }]}
        image={IMG.towersDark}
      />

      <section className="container-x py-12 lg:py-20">
        <div role="group" aria-label={t.projects.category} className="-mx-5 flex gap-1 overflow-x-auto border-b border-line px-5 pb-4 scrollbar-none sm:mx-0 sm:px-0">
          {[null, ...CATEGORIES].map((value) => (
            <button
              key={value ?? 'all'}
              type="button"
              onClick={() => select(value)}
              aria-pressed={category === value}
              className={cn(
                'h-10 shrink-0 px-4 text-sm transition-colors',
                category === value ? 'bg-ink text-white' : 'text-ink/70 hover:bg-mist hover:text-ink',
              )}
            >
              {value ? t.projects.categories[value] : t.common.all}
            </button>
          ))}
        </div>

        {error ? (
          <ErrorState onRetry={reload} className="mt-12" />
        ) : !projects ? (
          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            <Skeleton className="aspect-[16/11] lg:col-span-7" />
            <Skeleton className="aspect-[4/5] lg:col-span-5" />
          </div>
        ) : projects.length === 0 ? (
          <EmptyState className="mt-12" title={t.projects.emptyTitle} />
        ) : (
          <div className={cn('mt-12 grid gap-x-8 gap-y-16 transition-opacity lg:grid-cols-12 lg:gap-y-24', loading && 'opacity-50')}>
            {projects.map((project, index) => {
              const slot = RHYTHM[index % RHYTHM.length]
              return (
                <Reveal key={project.id} className={slot.col}>
                  <ProjectCard project={project} aspect={slot.aspect} size={slot.col.includes('7') ? 'lg' : 'md'} />
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone">{l(project.summary)}</p>
                </Reveal>
              )
            })}
          </div>
        )}
      </section>

      <QuoteCta title={t.projects.similar} image={IMG.construction} />
    </>
  )
}

