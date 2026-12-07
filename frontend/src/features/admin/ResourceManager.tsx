import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/States'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { useToast } from '@/hooks/useToast'
import type { CollectionApi, EntityInput } from '@/services/collection'
import type { Entity, LocalizedText } from '@/types'
import { slugify } from '@/utils/format'
import { AdminPageHeader } from './AdminUi'
import { DataTable, FilterSelect, TableToolbar, type Column } from './DataTable'
import { ResourceForm } from './ResourceForm'
import { validateDraft, type Draft, type DraftErrors, type FieldDef } from './resourceSchema'

export interface ResourceFilter<T> {
  key: string
  label: string
  options: { value: string; label: string }[]
  matches: (row: T, value: string) => boolean
}

interface ResourceManagerProps<T extends Entity> {
  title: string
  description?: string
  /** Singular noun for dialog titles, e.g. "product". */
  entityName: string
  api: CollectionApi<T>
  columns: Column<T>[]
  fields: FieldDef[]
  createEmpty: () => EntityInput<T>
  getName: (row: T) => string
  searchText: (row: T) => string
  filters?: ResourceFilter<T>[]
  previewPath?: (row: T) => string | null
}

/**
 * Generic CRUD screen: searchable/filterable table, create/edit dialog driven
 * by field definitions, and confirmed deletion.
 */
export function ResourceManager<T extends Entity>({
  title,
  description,
  entityName,
  api,
  columns,
  fields,
  createEmpty,
  getName,
  searchText,
  filters = [],
  previewPath,
}: ResourceManagerProps<T>) {
  const { t, f } = useI18n()
  const { notify } = useToast()
  const { data: rows, loading, error, reload } = useAsync(() => api.list(), [])

  const [search, setSearch] = useState('')
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null)
  const [errors, setErrors] = useState<DraftErrors>({})
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<T | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const needle = search.trim().toLocaleLowerCase()
  const visible = (rows ?? []).filter(
    (row) =>
      (!needle || searchText(row).toLocaleLowerCase().includes(needle)) &&
      filters.every((filter) => !filterValues[filter.key] || filter.matches(row, filterValues[filter.key])),
  )

  const openCreate = () => {
    setErrors({})
    setEditing({ id: null, draft: createEmpty() as Draft })
  }

  const openEdit = (row: T) => {
    setErrors({})
    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...rest } = row
    setEditing({ id: row.id, draft: structuredClone(rest) as Draft })
  }

  const change = (name: string, value: unknown) => {
    setEditing((current) => (current ? { ...current, draft: { ...current.draft, [name]: value } } : current))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: '' }))
  }

  const save = async () => {
    if (!editing) return
    const draft = { ...editing.draft }
    // Derive a URL slug from the English name/title when left blank.
    if ('slug' in draft && !draft.slug) {
      const source = (draft.name ?? draft.title) as LocalizedText | undefined
      draft.slug = slugify(source?.en ?? '')
    }
    const nextErrors = Object.fromEntries(
      Object.entries(validateDraft(draft, fields, t.validation.required)).filter(([, message]) => message),
    )
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      notify(t.admin.common.error, 'error')
      return
    }
    setSaving(true)
    try {
      if (editing.id) await api.update(editing.id, draft as Partial<EntityInput<T>>)
      else await api.create(draft as EntityInput<T>)
      notify(editing.id ? t.admin.common.saved : t.admin.common.created)
      setEditing(null)
      reload()
    } catch {
      notify(t.common.errorBody, 'error')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await api.remove(deleting.id)
      notify(t.admin.common.deleted)
      setDeleting(null)
      reload()
    } catch {
      notify(t.common.errorBody, 'error')
    } finally {
      setDeleteBusy(false)
    }
  }

  const actionColumn: Column<T> = {
    key: '__actions',
    header: t.admin.common.actions,
    className: 'w-32 text-end',
    render: (row) => {
      const preview = previewPath?.(row)
      return (
        <div className="flex justify-end gap-1" onClick={(event) => event.stopPropagation()}>
          {preview && (
            <Link to={preview} target="_blank" className="p-2 text-stone hover:text-ink" aria-label={`${t.admin.common.view}: ${getName(row)}`}>
              <ExternalLink className="size-4" />
            </Link>
          )}
          <button type="button" onClick={() => openEdit(row)} className="p-2 text-stone hover:text-ink" aria-label={`${t.admin.common.edit}: ${getName(row)}`}>
            <Pencil className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(row)}
            className="p-2 text-stone hover:text-danger"
            aria-label={`${t.admin.common.delete}: ${getName(row)}`}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      )
    },
  }

  return (
    <div>
      <AdminPageHeader
        title={title}
        description={description}
        actions={
          <Button size="sm" onClick={openCreate} icon={<Plus className="size-4" aria-hidden />}>
            {t.admin.common.add}
          </Button>
        }
      />

      <TableToolbar search={search} onSearch={setSearch}>
        {filters.map((filter) => (
          <FilterSelect
            key={filter.key}
            label={filter.label}
            value={filterValues[filter.key] ?? ''}
            onChange={(value) => setFilterValues((current) => ({ ...current, [filter.key]: value }))}
            options={filter.options}
          />
        ))}
      </TableToolbar>

      {error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <DataTable rows={visible} columns={[...columns, actionColumn]} getKey={(row) => row.id} onRowClick={openEdit} loading={loading} />
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? f(t.admin.common.editing, { name: entityName }) : f(t.admin.common.creating, { name: entityName })}
        size="xl"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setEditing(null)}>
              {t.admin.common.cancel}
            </Button>
            <Button size="sm" onClick={save} loading={saving}>
              {editing?.id ? t.admin.common.save : t.admin.common.create}
            </Button>
          </>
        }
      >
        {editing && <ResourceForm fields={fields} draft={editing.draft} errors={errors} onChange={change} />}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={t.admin.common.confirmTitle}
        body={f(t.admin.common.confirmBody, { name: deleting ? getName(deleting) : '' })}
        confirmLabel={t.admin.common.confirm}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
