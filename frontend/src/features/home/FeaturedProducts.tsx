import { TextLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { CatalogCard, CatalogCardSkeleton } from '@/features/catalog/CatalogCard'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { productsApi } from '@/services/catalogService'
import { categoriesApi } from '@/services/contentService'
import { paths } from '@/routes/paths'

export function FeaturedProducts() {
  const { t, l } = useI18n()
  const { data } = useAsync(
    () => Promise.all([productsApi.featured(6), categoriesApi.byKind('product')]),
    [],
  )
  const [products, categories] = data ?? [null, []]
  const categoryName = (slug: string) => l(categories.find((category) => category.slug === slug)?.name)

  return (
    <section className="bg-paper py-20 lg:py-32" aria-labelledby="featured-title">
      <div className="container-x">
        <SectionHeader
          index="03"
          eyebrow={t.home.featured.eyebrow}
          title={t.home.featured.title}
          intro={t.home.featured.intro}
          action={<TextLink to={paths.products}>{t.common.viewAll}</TextLink>}
        />
        <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {!products && Array.from({ length: 3 }, (_, index) => <CatalogCardSkeleton key={index} />)}
          {products?.map((product, index) => (
            <Reveal key={product.id} delay={(index % 3) * 0.08} className="h-full">
              <CatalogCard item={product} categoryLabel={categoryName(product.category)} className="h-full" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
