import { Check, ClipboardList, FileText, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Button, TextLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/States'
import { ProjectCard } from '@/features/projects/ProjectCard'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { useQuoteList } from '@/hooks/useQuoteList'
import { useSiteData } from '@/hooks/useSiteData'
import { useToast } from '@/hooks/useToast'
import { accessoriesApi, productsApi } from '@/services/catalogService'
import { categoriesApi, projectsApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import type { CatalogItem, CatalogKind } from '@/types'
import { cn } from '@/utils/cn'
import { CatalogCard } from './CatalogCard'
import { COLOR_SWATCHES, optionText } from './optionLabels'
import { ProductGallery } from './ProductGallery'

async function loadDetail(kind: CatalogKind, slug: string) {
  const api = kind === 'product' ? productsApi : accessoriesApi
  const item = (await api.bySlug(slug)) as CatalogItem | null
  if (!item) return null
  const [related, categories, projects] = await Promise.all([
    (api.related as (item: CatalogItem, limit?: number) => Promise<CatalogItem[]>)(item, 4),
    categoriesApi.byKind(kind),
    kind === 'product' ? projectsApi.published() : Promise.resolve([]),
  ])
  return {
    item,
    related,
    categories,
    projects: projects.filter((project) => project.products.includes(item.slug)).slice(0, 2),
  }
}

function Chip({ children, active }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex h-9 items-center gap-2 border px-3 text-xs',
        active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink',
      )}
    >
      {children}
    </span>
  )
}

export function CatalogDetail({ kind, slug }: { kind: CatalogKind; slug: string }) {
  const { t, l } = useI18n()
  const { settings } = useSiteData()
  const quoteList = useQuoteList()
  const { notify } = useToast()
  const { data, error, initialLoading, loading, reload } = useAsync(() => loadDetail(kind, slug), [kind, slug])

  const detail = data && data.item.slug === slug ? data : null
  const item = detail?.item
  useDocumentMeta(item ? l(item.name) : undefined, item ? l(item.summary) : undefined)

  const listPath = kind === 'product' ? paths.products : paths.accessories
  const listLabel = kind === 'product' ? t.nav.products : t.nav.accessories

  if (error) return <div className="container-x pt-32 pb-20"><ErrorState onRetry={reload} /></div>
  if (initialLoading || (loading && !detail)) return <PageLoader />

  if (!detail || !item) {
    return (
      <div className="container-x pt-32 pb-20">
        <EmptyState
          as="h1"
          title={t.product.notFoundTitle}
          body={t.product.notFoundBody}
          action={
            <Button to={listPath} variant="outline" size="sm">
              {t.product.backToCatalog}
            </Button>
          }
        />
      </div>
    )
  }

  const category = detail.categories.find((entry) => entry.slug === item.category)
  const name = l(item.name)
  const inList = quoteList.has(item.slug)
  const quoteLink = `${paths.quote}?${kind}=${item.slug}`

  return (
    <article>
      <div className="container-x pt-28 lg:pt-32">
        <Breadcrumbs
          items={[
            { label: listLabel, to: listPath },
            ...(category ? [{ label: l(category.name), to: `${listPath}?category=${category.slug}` }] : []),
            { label: name },
          ]}
        />
      </div>

      <section className="container-x grid gap-10 pt-8 pb-16 lg:grid-cols-12 lg:gap-16 lg:pb-24">
        <div className="lg:col-span-7">
          <ProductGallery key={item.slug} images={item.images} alt={name} />
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow flex flex-wrap items-center gap-3">
              {category && <span>{l(category.name)}</span>}
              <span className="h-px w-6 bg-ink/20" aria-hidden />
              <span>
                {t.product.sku} {item.sku}
              </span>
            </p>
            <h1 className="mt-4 text-4xl leading-[1.05] font-light tracking-tight text-balance lg:text-5xl">{name}</h1>
            <p className="mt-5 text-lg leading-relaxed text-ink/80">{l(item.summary)}</p>
            <p className="mt-4 text-sm leading-relaxed text-stone">{l(item.description)}</p>

            <div className="mt-8 space-y-6 border-t border-line pt-8">
              {item.kind === 'product' ? (
                <>
                  <div>
                    <h2 className="eyebrow mb-3">{t.product.thicknesses}</h2>
                    <div className="flex flex-wrap gap-2">
                      {item.thicknesses.map((value) => (
                        <Chip key={value}>
                          {value} {t.common.mm}
                        </Chip>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h2 className="eyebrow mb-3">{t.product.colors}</h2>
                    <div className="flex flex-wrap gap-2">
                      {item.colors.map((color) => (
                        <Chip key={color}>
                          <span
                            className="size-3.5 border border-ink/15"
                            style={{ backgroundColor: COLOR_SWATCHES[color] }}
                            aria-hidden
                          />
                          {optionText(t, 'colors', color)}
                        </Chip>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h2 className="eyebrow mb-3">{t.product.compatibleThickness}</h2>
                    <div className="flex flex-wrap gap-2">
                      {item.glassThicknesses.map((value) => (
                        <Chip key={value}>
                          {value} {t.common.mm}
                        </Chip>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h2 className="eyebrow mb-3">{t.product.materials}</h2>
                    <div className="flex flex-wrap gap-2">
                      {item.materials.map((material) => (
                        <Chip key={material}>{optionText(t, 'materials', material)}</Chip>
                      ))}
                    </div>
                  </div>
                </>
              )}
              <div>
                <h2 className="eyebrow mb-3">{t.product.finishes}</h2>
                <div className="flex flex-wrap gap-2">
                  {item.finishes.map((finish) => (
                    <Chip key={finish}>{optionText(t, 'finishes', finish)}</Chip>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex gap-3 border-s-2 border-steel bg-white p-5 text-sm leading-relaxed text-stone">
              <FileText className="mt-0.5 size-4 shrink-0 text-steel" aria-hidden />
              <p>{t.product.pricingNote}</p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button to={quoteLink} size="lg" arrow className="flex-1">
                {t.common.requestQuote}
              </Button>
              <Button
                variant={inList ? 'accent' : 'outline'}
                size="lg"
                className="flex-1"
                icon={inList ? <Check className="size-4" aria-hidden /> : <ClipboardList className="size-4" aria-hidden />}
                onClick={() => {
                  if (inList) return
                  quoteList.add(item)
                  notify(`${name} — ${t.common.inQuoteList}`)
                }}
              >
                {inList ? t.common.inQuoteList : t.common.addToQuote}
              </Button>
            </div>
            <a
              href={`tel:${settings.phone.replace(/\s/g, '')}`}
              className="mt-5 inline-flex items-center gap-2 text-sm text-stone hover:text-ink"
            >
              <Phone className="size-4" aria-hidden />
              <span dir="ltr">{settings.phone}</span>
            </a>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white py-16 lg:py-24" aria-labelledby="specs-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <h2 id="specs-title" className="text-3xl font-light">
              {t.product.specifications}
            </h2>
            <dl className="mt-8 border-t border-ink">
              {item.specs.map((spec) => (
                <div key={spec.key} className="grid grid-cols-2 gap-6 border-b border-line py-4 text-sm">
                  <dt className="text-stone">{t.specs[spec.key]}</dt>
                  <dd className="text-ink tabular-nums" dir="ltr">
                    <span className="block text-start rtl:text-end">{spec.value}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <div className="space-y-14 lg:col-span-5 lg:col-start-8">
            {item.kind === 'product' && (
              <Reveal>
                <h2 className="text-3xl font-light">{t.product.applications}</h2>
                <ul className="mt-8 grid border-s border-t border-line bg-white sm:grid-cols-2">
                  {item.applications.map((application) => (
                    <li key={application} className="flex items-center gap-3 border-e border-b border-line px-4 py-4 text-sm">
                      <span className="size-1.5 shrink-0 bg-steel" aria-hidden />
                      {optionText(t, 'applications', application)}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {item.kind === 'product' && (
              <Reveal>
                <h2 className="text-3xl font-light">{t.product.customization}</h2>
                <p className="mt-3 text-sm leading-relaxed text-stone">{t.product.customizationBody}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {item.customizations.map((option) => (
                    <li key={option}>
                      <Chip>
                        <Check className="size-3.5 text-steel" aria-hidden />
                        {optionText(t, 'customizations', option)}
                      </Chip>
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <TextLink to={quoteLink}>{t.common.requestQuote}</TextLink>
                </div>
              </Reveal>
            )}
            {item.kind === 'accessory' && (
              <Reveal>
                <h2 className="text-3xl font-light">{t.product.overview}</h2>
                <p className="mt-6 text-sm leading-relaxed text-stone">{l(category?.description)}</p>
                <div className="mt-8">
                  <TextLink to={`${paths.accessories}?category=${item.category}`}>{l(category?.name) || t.nav.accessories}</TextLink>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {detail.projects.length > 0 && (
        <section className="bg-paper py-16 lg:py-24" aria-labelledby="used-in-title">
          <div className="container-x">
            <h2 id="used-in-title" className="text-3xl font-light">
              {t.projects.title}
            </h2>
            <div className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2">
              {detail.projects.map((project) => (
                <ProjectCard key={project.id} project={project} aspect="aspect-[16/10]" />
              ))}
            </div>
          </div>
        </section>
      )}

      {detail.related.length > 0 && (
        <section className="border-t border-line bg-paper py-16 lg:py-24" aria-labelledby="related-title">
          <div className="container-x">
            <div className="flex items-end justify-between gap-6">
              <h2 id="related-title" className="text-3xl font-light">
                {t.product.related}
              </h2>
              <Link to={listPath} className="text-sm text-stone hover:text-ink">
                {t.common.viewAll}
              </Link>
            </div>
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {detail.related.map((related) => (
                <CatalogCard
                  key={related.id}
                  item={related}
                  categoryLabel={l(detail.categories.find((entry) => entry.slug === related.category)?.name)}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
