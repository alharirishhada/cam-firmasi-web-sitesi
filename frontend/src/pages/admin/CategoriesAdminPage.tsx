import { Img } from '@/components/ui/Img'
import { Badge } from '@/features/admin/AdminUi'
import { ResourceManager } from '@/features/admin/ResourceManager'
import type { FieldDef } from '@/features/admin/resourceSchema'
import { useI18n } from '@/hooks/useI18n'
import { categoriesApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import type { Category } from '@/types'

export function CategoriesAdminPage() {
  const { t, l } = useI18n()
  const fd = t.admin.fields
  const kindOptions = [
    { value: 'product', label: t.nav.products },
    { value: 'accessory', label: t.nav.accessories },
  ]

  const fields: FieldDef[] = [
    { name: 'name', label: fd.name, type: 'localized', required: true, wide: true },
    { name: 'slug', label: fd.slug, type: 'slug' },
    { name: 'kind', label: fd.kind, type: 'select', options: kindOptions },
    { name: 'order', label: fd.order, type: 'number' },
    { name: 'visible', label: fd.visible, type: 'switch' },
    { name: 'description', label: fd.description, type: 'localized-text' },
    { name: 'image', label: t.admin.common.image, type: 'image', required: true, wide: true },
  ]

  return (
    <ResourceManager<Category>
      title={t.admin.nav.categories}
      entityName={t.admin.nav.categories}
      api={categoriesApi}
      fields={fields}
      getName={(row) => l(row.name)}
      searchText={(row) => `${Object.values(row.name).join(' ')} ${row.slug}`}
      previewPath={(row) =>
        row.kind === 'product'
          ? row.slug === 'accessories'
            ? paths.accessories
            : `${paths.products}?category=${row.slug}`
          : `${paths.accessories}?category=${row.slug}`
      }
      createEmpty={() => ({
        slug: '',
        kind: 'product',
        name: { en: '', tr: '', ar: '' },
        description: { en: '', tr: '', ar: '' },
        image: '',
        order: 10,
        visible: true,
      })}
      filters={[{ key: 'kind', label: fd.kind, options: kindOptions, matches: (row, value) => row.kind === value }]}
      columns={[
        {
          key: 'name',
          header: fd.name,
          sortValue: (row) => l(row.name),
          render: (row) => (
            <div className="flex items-center gap-3">
              <Img src={row.image} alt="" width={120} sizes="48px" wrapperClassName="size-12 shrink-0" />
              <div>
                <p className="font-medium text-ink">{l(row.name)}</p>
                <p className="text-xs text-stone" dir="ltr">
                  /{row.slug}
                </p>
              </div>
            </div>
          ),
        },
        {
          key: 'kind',
          header: fd.kind,
          sortValue: (row) => row.kind,
          render: (row) => (row.kind === 'product' ? t.nav.products : t.nav.accessories),
        },
        { key: 'order', header: fd.order, sortValue: (row) => row.order, render: (row) => <span className="tabular-nums">{row.order}</span> },
        {
          key: 'visible',
          header: t.admin.common.status,
          render: (row) => (
            <Badge tone={row.visible ? 'success' : 'neutral'}>{row.visible ? t.admin.common.visible : t.admin.common.hidden}</Badge>
          ),
        },
      ]}
    />
  )
}
