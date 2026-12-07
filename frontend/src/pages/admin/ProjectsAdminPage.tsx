import { Star } from 'lucide-react'
import { Img } from '@/components/ui/Img'
import { statusOptions } from '@/features/admin/adminOptions'
import { Badge } from '@/features/admin/AdminUi'
import { ResourceManager } from '@/features/admin/ResourceManager'
import type { FieldDef } from '@/features/admin/resourceSchema'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { productsApi } from '@/services/catalogService'
import { projectsApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import type { Project, ProjectCategory } from '@/types'

const CATEGORIES: ProjectCategory[] = ['residential', 'commercial', 'office', 'interior']

export function ProjectsAdminPage() {
  const { t, l } = useI18n()
  const { data: products } = useAsync(() => productsApi.list(), [])
  const fd = t.admin.fields
  const categoryOptions = CATEGORIES.map((value) => ({ value, label: t.projects.categories[value] }))

  const fields: FieldDef[] = [
    { name: 'title', label: fd.title, type: 'localized', required: true, wide: true },
    { name: 'slug', label: fd.slug, type: 'slug' },
    { name: 'category', label: fd.category, type: 'select', options: categoryOptions },
    { name: 'location', label: fd.location, type: 'localized', required: true, wide: true },
    { name: 'year', label: fd.year, type: 'number', required: true },
    { name: 'area', label: fd.area, type: 'text' },
    { name: 'client', label: fd.client, type: 'text' },
    { name: 'status', label: fd.status, type: 'select', options: statusOptions(t) },
    { name: 'featured', label: fd.featured, type: 'switch' },
    { name: 'summary', label: fd.summary, type: 'localized-text', required: true },
    { name: 'description', label: fd.description, type: 'localized-text' },
    { name: 'materials', label: t.projects.materials, type: 'localized-lines' },
    {
      name: 'products',
      label: t.projects.products,
      type: 'multiselect',
      options: (products ?? []).map((product) => ({ value: product.slug, label: l(product.name) })),
    },
    { name: 'cover', label: fd.cover, type: 'image', required: true, wide: true },
    { name: 'gallery', label: fd.gallery, type: 'images' },
  ]

  return (
    <ResourceManager<Project>
      title={t.admin.nav.projects}
      entityName={t.admin.nav.projects}
      api={projectsApi}
      fields={fields}
      getName={(row) => l(row.title)}
      searchText={(row) => `${Object.values(row.title).join(' ')} ${Object.values(row.location).join(' ')} ${row.client}`}
      previewPath={(row) => (row.status === 'published' ? paths.project(row.slug) : null)}
      createEmpty={() => ({
        slug: '',
        title: { en: '', tr: '', ar: '' },
        category: 'residential',
        location: { en: '', tr: '', ar: '' },
        year: new Date().getFullYear(),
        client: '',
        area: '',
        summary: { en: '', tr: '', ar: '' },
        description: { en: '', tr: '', ar: '' },
        materials: [],
        products: [],
        cover: '',
        gallery: [],
        featured: false,
        status: 'draft',
      })}
      filters={[
        { key: 'category', label: fd.category, options: categoryOptions, matches: (row, value) => row.category === value },
        { key: 'status', label: fd.status, options: statusOptions(t), matches: (row, value) => row.status === value },
      ]}
      columns={[
        {
          key: 'title',
          header: fd.title,
          sortValue: (row) => l(row.title),
          render: (row) => (
            <div className="flex items-center gap-3">
              <Img src={row.cover} alt="" width={160} sizes="64px" wrapperClassName="h-12 w-16 shrink-0" />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 truncate font-medium text-ink">
                  {l(row.title)}
                  {row.featured && <Star className="size-3.5 shrink-0 fill-steel text-steel" aria-label={t.admin.common.featured} />}
                </p>
                <p className="text-xs text-stone">{l(row.location)}</p>
              </div>
            </div>
          ),
        },
        { key: 'category', header: fd.category, sortValue: (row) => row.category, render: (row) => t.projects.categories[row.category] },
        { key: 'year', header: fd.year, sortValue: (row) => row.year, render: (row) => <span className="tabular-nums">{row.year}</span> },
        { key: 'area', header: fd.area, render: (row) => <span className="text-stone">{row.area}</span> },
        {
          key: 'status',
          header: fd.status,
          render: (row) => (
            <Badge tone={row.status === 'published' ? 'success' : 'neutral'}>
              {row.status === 'published' ? t.admin.common.published : t.admin.common.draft}
            </Badge>
          ),
        },
      ]}
    />
  )
}
