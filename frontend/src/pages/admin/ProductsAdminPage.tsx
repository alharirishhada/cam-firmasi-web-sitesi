import { Star } from 'lucide-react'
import { Img } from '@/components/ui/Img'
import { categoryOptions, dictionaryOptions, GLASS_FINISHES, statusOptions } from '@/features/admin/adminOptions'
import { Badge } from '@/features/admin/AdminUi'
import { ResourceManager } from '@/features/admin/ResourceManager'
import type { FieldDef } from '@/features/admin/resourceSchema'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { productsApi } from '@/services/catalogService'
import { categoriesApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import type { Product } from '@/types'
import { formatDate } from '@/utils/format'

export function ProductsAdminPage() {
  const { t, l, lang } = useI18n()
  const { data: categories } = useAsync(() => categoriesApi.byKind('product'), [])
  const glassCategories = categories?.filter((category) => category.slug !== 'accessories')
  const catOptions = categoryOptions(glassCategories, (category) => l(category.name))
  const fd = t.admin.fields

  const fields: FieldDef[] = [
    { name: 'name', label: fd.name, type: 'localized', required: true, wide: true },
    { name: 'slug', label: fd.slug, type: 'slug' },
    { name: 'sku', label: fd.sku, type: 'text', required: true },
    { name: 'category', label: fd.category, type: 'select', options: catOptions, required: true },
    { name: 'status', label: fd.status, type: 'select', options: statusOptions(t) },
    { name: 'summary', label: fd.summary, type: 'localized-text', required: true },
    { name: 'description', label: fd.description, type: 'localized-text' },
    { name: 'images', label: t.admin.common.images, type: 'images', required: true },
    { name: 'thicknesses', label: fd.thicknesses, type: 'numbers', required: true },
    { name: 'featured', label: fd.featured, type: 'switch' },
    { name: 'colors', label: fd.colors, type: 'multiselect', options: dictionaryOptions(t, 'colors') },
    { name: 'finishes', label: fd.finishes, type: 'multiselect', options: dictionaryOptions(t, 'finishes', GLASS_FINISHES) },
    { name: 'applications', label: fd.applications, type: 'multiselect', options: dictionaryOptions(t, 'applications') },
    { name: 'customizations', label: fd.customizations, type: 'multiselect', options: dictionaryOptions(t, 'customizations') },
    { name: 'specs', label: t.product.specifications, type: 'specs' },
  ]

  return (
    <ResourceManager<Product>
      title={t.admin.nav.products}
      entityName={t.admin.nav.products}
      api={productsApi}
      fields={fields}
      getName={(row) => l(row.name)}
      searchText={(row) => `${Object.values(row.name).join(' ')} ${row.sku} ${row.slug}`}
      previewPath={(row) => (row.status === 'published' ? paths.product(row.slug) : null)}
      createEmpty={() => ({
        kind: 'product',
        slug: '',
        sku: '',
        category: 'tempered',
        name: { en: '', tr: '', ar: '' },
        summary: { en: '', tr: '', ar: '' },
        description: { en: '', tr: '', ar: '' },
        images: [],
        specs: [],
        finishes: [],
        thicknesses: [],
        colors: [],
        applications: [],
        customizations: [],
        featured: false,
        status: 'draft',
      })}
      filters={[
        { key: 'category', label: fd.category, options: catOptions, matches: (row, value) => row.category === value },
        { key: 'status', label: fd.status, options: statusOptions(t), matches: (row, value) => row.status === value },
      ]}
      columns={[
        {
          key: 'name',
          header: fd.name,
          sortValue: (row) => l(row.name),
          render: (row) => (
            <div className="flex items-center gap-3">
              <Img src={row.images[0] ?? ''} alt="" width={120} sizes="48px" wrapperClassName="size-12 shrink-0" />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 truncate font-medium text-ink">
                  {l(row.name)}
                  {row.featured && <Star className="size-3.5 shrink-0 fill-steel text-steel" aria-label={t.admin.common.featured} />}
                </p>
                <p className="text-xs text-stone">{row.sku}</p>
              </div>
            </div>
          ),
        },
        {
          key: 'category',
          header: fd.category,
          sortValue: (row) => row.category,
          render: (row) => l(categories?.find((category) => category.slug === row.category)?.name) || row.category,
        },
        {
          key: 'thicknesses',
          header: fd.thicknesses,
          render: (row) => <span className="text-stone tabular-nums">{row.thicknesses.join(' · ')}</span>,
        },
        {
          key: 'status',
          header: fd.status,
          sortValue: (row) => row.status,
          render: (row) => (
            <Badge tone={row.status === 'published' ? 'success' : 'neutral'}>
              {row.status === 'published' ? t.admin.common.published : t.admin.common.draft}
            </Badge>
          ),
        },
        {
          key: 'updated',
          header: t.admin.common.updated,
          sortValue: (row) => row.updatedAt,
          render: (row) => <span className="text-xs text-stone">{formatDate(row.updatedAt, lang)}</span>,
        },
      ]}
    />
  )
}
