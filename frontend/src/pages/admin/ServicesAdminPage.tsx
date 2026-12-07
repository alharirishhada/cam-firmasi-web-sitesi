import { Img } from '@/components/ui/Img'
import { statusOptions } from '@/features/admin/adminOptions'
import { Badge } from '@/features/admin/AdminUi'
import { ResourceManager } from '@/features/admin/ResourceManager'
import type { FieldDef } from '@/features/admin/resourceSchema'
import { ServiceIcon } from '@/features/services/ServiceIcon'
import { useI18n } from '@/hooks/useI18n'
import { servicesApi } from '@/services/contentService'
import { paths } from '@/routes/paths'
import type { Service } from '@/types'

const ICONS: Service['icon'][] = ['factory', 'scissors', 'hard-hat', 'building', 'compass']

export function ServicesAdminPage() {
  const { t, l } = useI18n()
  const fd = t.admin.fields

  const fields: FieldDef[] = [
    { name: 'name', label: fd.name, type: 'localized', required: true, wide: true },
    { name: 'slug', label: fd.slug, type: 'slug' },
    { name: 'icon', label: fd.icon, type: 'select', options: ICONS.map((icon) => ({ value: icon, label: icon })) },
    { name: 'order', label: fd.order, type: 'number' },
    { name: 'status', label: fd.status, type: 'select', options: statusOptions(t) },
    { name: 'summary', label: fd.summary, type: 'localized-text', required: true },
    { name: 'description', label: fd.description, type: 'localized-text' },
    { name: 'capabilities', label: t.services.capabilities, type: 'localized-lines' },
    { name: 'image', label: t.admin.common.image, type: 'image', required: true, wide: true },
  ]

  return (
    <ResourceManager<Service>
      title={t.admin.nav.services}
      entityName={t.admin.nav.services}
      api={servicesApi}
      fields={fields}
      getName={(row) => l(row.name)}
      searchText={(row) => `${Object.values(row.name).join(' ')} ${row.slug}`}
      previewPath={(row) => `${paths.services}#${row.slug}`}
      createEmpty={() => ({
        slug: '',
        icon: 'factory',
        name: { en: '', tr: '', ar: '' },
        summary: { en: '', tr: '', ar: '' },
        description: { en: '', tr: '', ar: '' },
        capabilities: [],
        image: '',
        order: 10,
        status: 'draft',
      })}
      columns={[
        {
          key: 'name',
          header: fd.name,
          sortValue: (row) => l(row.name),
          render: (row) => (
            <div className="flex items-center gap-3">
              <Img src={row.image} alt="" width={120} sizes="48px" wrapperClassName="size-12 shrink-0" />
              <div className="flex items-center gap-2">
                <ServiceIcon name={row.icon} className="size-4 text-steel" />
                <span className="font-medium text-ink">{l(row.name)}</span>
              </div>
            </div>
          ),
        },
        { key: 'summary', header: fd.summary, render: (row) => <span className="line-clamp-2 text-stone">{l(row.summary)}</span> },
        { key: 'order', header: fd.order, sortValue: (row) => row.order, render: (row) => <span className="tabular-nums">{row.order}</span> },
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
