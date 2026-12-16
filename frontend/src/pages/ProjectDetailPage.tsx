import { ArrowRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { QuoteCta } from '@/components/sections/QuoteCta'
import { Button } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/States'
import { CatalogCard } from '@/features/catalog/CatalogCard'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { productsApi } from '@/services/catalogService'
import { projectsApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import { cn } from '@/utils/cn'

async function loadProject(slug: string) {
  const result = await projectsApi.bySlug(slug)
  if (!result) return null
  const products = await productsApi.bySlugs(result.project.products)
  return { ...result, products }
}

const GALLERY_LAYOUT = ['lg:col-span-7 aspect-[4/3]', 'lg:col-span-5 aspect-[4/5]', 'lg:col-span-12 aspect-[21/9]']

export function ProjectDetailPage() {
  const { slug = '' } = useParams()
  const { t, l } = useI18n()
  const { data, error, loading, initialLoading, reload } = useAsync(() => loadProject(slug), [slug])
  const detail = data && data.project.slug === slug ? data : null
  useDocumentMeta(detail ? l(detail.project.title) : undefined, detail ? l(detail.project.summary) : undefined)

  if (error) return <div className="container-x pt-32 pb-20"><ErrorState onRetry={reload} /></div>
  if (initialLoading || (loading && !detail)) return <PageLoader />
  if (!detail) {
    return (
      <div className="container-x pt-32 pb-20">
        <EmptyState
          as="h1"
          title={t.projects.notFoundTitle}
          body={t.projects.notFoundBody}
          action={
            <Button to={paths.projects} variant="outline" size="sm">
              {t.projects.backToProjects}
            </Button>
          }
        />
      </div>
    )
  }

  const { project, next, products } = detail
  const facts = [
    { label: t.projects.location, value: l(project.location) },
    { label: t.projects.category, value: t.projects.categories[project.category] },
    { label: t.projects.year, value: String(project.year) },
    { label: t.projects.area, value: project.area },
    ...(project.client ? [{ label: t.projects.client, value: project.client }] : []),
  ]

  return (
    <article>
      <PageHeader
        eyebrow={t.projects.categories[project.category]}
        title={l(project.title)}
        intro={l(project.summary)}
        image={project.cover}
        crumbs={[{ label: t.nav.projects, to: paths.projects }, { label: l(project.title) }]}
      >
        <dl className="mt-14 grid grid-cols-2 border-t border-white/20 sm:grid-cols-3 lg:grid-cols-5">
          {facts.map((fact) => (
            <div key={fact.label} className="border-b border-white/10 py-5 pe-4 lg:border-b-0">
              <dt className="text-xs text-white/50">{fact.label}</dt>
              <dd className="mt-1.5 text-sm text-white">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-12 lg:py-24">
        <Reveal className="lg:col-span-7">
          <h2 className="eyebrow">{t.projects.overview}</h2>
          <p className="mt-6 text-2xl leading-relaxed font-light text-ink lg:text-[1.75rem]">{l(project.description)}</p>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
          <h2 className="eyebrow">{t.projects.materials}</h2>
          <ul className="mt-6 border-t border-line">
            {project.materials.map((material, index) => (
              <li key={index} className="flex gap-4 border-b border-line py-4 text-sm text-ink">
                <span className="text-xs text-stone tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                {l(material)}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {project.gallery.length > 0 && (
        <section className="container-x pb-16 lg:pb-24" aria-label={t.projects.gallery}>
          <div className="grid gap-4 lg:grid-cols-12">
            {project.gallery.map((image, index) => (
              <Reveal key={image + index} className={cn('relative overflow-hidden', GALLERY_LAYOUT[index % GALLERY_LAYOUT.length])}>
                <Img
                  src={image}
                  alt={`${l(project.title)} — ${index + 1}`}
                  width={index % 3 === 2 ? 1920 : 1200}
                  sizes={index % 3 === 2 ? '100vw' : '(min-width: 1024px) 50vw, 100vw'}
                  wrapperClassName="absolute inset-0"
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="border-t border-line bg-white py-16 lg:py-24" aria-labelledby="project-products">
          <div className="container-x">
            <h2 id="project-products" className="text-3xl font-light">
              {t.projects.products}
            </h2>
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <CatalogCard key={product.id} item={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {next && next.id !== project.id && (
        <Link to={paths.project(next.slug)} className="group relative block overflow-hidden bg-ink text-white">
          <Img src={next.cover} alt="" width={1920} wrapperClassName="absolute inset-0" className="opacity-40 transition-all duration-1000 group-hover:scale-105 group-hover:opacity-55" />
          <div className="container-x relative flex items-end justify-between gap-8 py-20 lg:py-32">
            <div>
              <p className="eyebrow text-white/60">{t.projects.next}</p>
              <p className="mt-4 text-headline font-light">{l(next.title)}</p>
              <p className="mt-2 text-sm text-white/60">{l(next.location)}</p>
            </div>
            <span className="flex size-14 shrink-0 items-center justify-center border border-white/40 transition-colors group-hover:bg-white group-hover:text-ink">
              <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden />
            </span>
          </div>
        </Link>
      )}

      <QuoteCta title={t.projects.similar} />
    </article>
  )
}
