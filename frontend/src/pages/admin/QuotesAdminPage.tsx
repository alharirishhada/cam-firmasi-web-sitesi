import { FileText, Mail, Phone, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { ErrorState } from '@/components/ui/States'
import { optionText } from '@/features/catalog/optionLabels'
import { AdminPageHeader, Badge } from '@/features/admin/AdminUi'
import { DataTable, FilterSelect, TableToolbar } from '@/features/admin/DataTable'
import { QUOTE_STATUSES, QUOTE_TONES } from '@/features/admin/quoteStatus'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { useToast } from '@/hooks/useToast'
import { categoriesApi } from '@/services/contentService'
import { quotesApi } from '@/services/inboxService'
import type { QuoteRequest, QuoteStatus } from '@/types'
import { formatDate, formatFileSize } from '@/utils/format'

export function QuotesAdminPage() {
  const { t, l, f, lang } = useI18n()
  const { notify } = useToast()
  const { data, loading, error, reload } = useAsync(() => Promise.all([quotesApi.list(), categoriesApi.byKind('product')]), [])
  const [quotes, categories] = data ?? [[], []]

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState<QuoteRequest | null>(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const glassName = (slug: string) =>
    slug === 'not-sure' ? t.quote.fields.notSure : l(categories.find((category) => category.slug === slug)?.name) || slug

  const needle = search.trim().toLocaleLowerCase()
  const rows = quotes.filter(
    (quote) =>
      (!status || quote.status === status) &&
      (!needle ||
        [quote.reference, quote.data.name, quote.data.company, quote.data.email, quote.data.city]
          .join(' ')
          .toLocaleLowerCase()
          .includes(needle)),
  )

  const open = (quote: QuoteRequest) => {
    setSelected(quote)
    setNote(quote.internalNote)
  }

  const update = async (patch: Partial<Pick<QuoteRequest, 'status' | 'internalNote'>>) => {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await quotesApi.update(selected.id, patch)
      setSelected(updated)
      notify(t.admin.common.saved)
      reload()
    } catch {
      notify(t.common.errorBody, 'error')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!selected) return
    await quotesApi.remove(selected.id)
    notify(t.admin.common.deleted)
    setDeleting(false)
    setSelected(null)
    reload()
  }

  const statusLabel = (value: QuoteStatus) => t.admin.quotes.statuses[value]
  const d = selected?.data

  return (
    <div>
      <AdminPageHeader title={t.admin.quotes.title} />

      <TableToolbar search={search} onSearch={setSearch}>
        <FilterSelect
          label={t.admin.common.status}
          value={status}
          onChange={setStatus}
          options={QUOTE_STATUSES.map((value) => ({ value, label: statusLabel(value) }))}
        />
      </TableToolbar>

      {error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <DataTable
          rows={rows}
          loading={loading}
          getKey={(row) => row.id}
          onRowClick={open}
          columns={[
            {
              key: 'reference',
              header: t.admin.quotes.reference,
              sortValue: (row) => row.reference,
              render: (row) => (
                <span className="font-medium text-ink tabular-nums" dir="ltr">
                  {row.reference}
                </span>
              ),
            },
            {
              key: 'customer',
              header: t.admin.quotes.customer,
              sortValue: (row) => row.data.name,
              render: (row) => (
                <div>
                  <p className="text-ink">{row.data.name}</p>
                  <p className="text-xs text-stone">{row.data.company || row.data.email}</p>
                </div>
              ),
            },
            {
              key: 'glass',
              header: t.admin.quotes.glass,
              render: (row) => (
                <div>
                  <p className="text-ink">{glassName(row.data.glassType)}</p>
                  <p className="text-xs text-stone tabular-nums" dir="ltr">
                    {row.data.width}×{row.data.height} · ×{row.data.quantity}
                  </p>
                </div>
              ),
            },
            {
              key: 'status',
              header: t.admin.common.status,
              sortValue: (row) => QUOTE_STATUSES.indexOf(row.status),
              render: (row) => <Badge tone={QUOTE_TONES[row.status]}>{statusLabel(row.status)}</Badge>,
            },
            {
              key: 'received',
              header: t.admin.quotes.received,
              sortValue: (row) => row.createdAt,
              render: (row) => <span className="text-xs text-stone">{formatDate(row.createdAt, lang)}</span>,
            },
          ]}
        />
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        variant="drawer"
        title={selected ? `${t.admin.quotes.detail} · ${selected.reference}` : ''}
        description={selected ? formatDate(selected.createdAt, lang, { dateStyle: 'long', timeStyle: 'short' }) : undefined}
        footer={
          <Button variant="ghost" size="sm" onClick={() => setDeleting(true)} icon={<Trash2 className="size-4" aria-hidden />}>
            {t.admin.common.delete}
          </Button>
        }
      >
        {selected && d && (
          <div className="space-y-8 text-sm">
            <div className="flex flex-wrap items-end gap-4 border border-line bg-paper p-4">
              <label className="flex-1">
                <span className="mb-2 block text-xs text-stone">{t.admin.quotes.changeStatus}</span>
                <Select
                  value={selected.status}
                  disabled={saving}
                  onChange={(event) => update({ status: event.target.value as QuoteStatus })}
                >
                  {QUOTE_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {statusLabel(value)}
                    </option>
                  ))}
                </Select>
              </label>
              <Badge tone={QUOTE_TONES[selected.status]}>{statusLabel(selected.status)}</Badge>
            </div>

            <section>
              <h3 className="eyebrow mb-3">{t.admin.quotes.contact}</h3>
              <p className="text-base text-ink">{d.name}</p>
              {d.company && <p className="text-stone">{d.company}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button href={`mailto:${d.email}?subject=${encodeURIComponent(selected.reference)}`} variant="outline" size="sm" icon={<Mail className="size-4" aria-hidden />}>
                  {d.email}
                </Button>
                <Button href={`tel:${d.phone.replace(/\s/g, '')}`} variant="outline" size="sm" icon={<Phone className="size-4" aria-hidden />}>
                  <span dir="ltr">{d.phone}</span>
                </Button>
              </div>
              <p className="mt-2 text-xs text-stone">
                {t.quote.fields.contactMethod}: {t.quote.contactMethods[d.contactMethod]}
              </p>
            </section>

            <section>
              <h3 className="eyebrow mb-3">{t.admin.quotes.specification}</h3>
              <dl className="grid grid-cols-2 gap-px border border-line bg-line">
                {[
                  [t.quote.fields.glassType, glassName(d.glassType)],
                  [t.quote.fields.thickness, d.thickness === 'not-sure' ? t.quote.fields.notSure : `${d.thickness} ${t.common.mm}`],
                  [t.quote.fields.color, d.color === 'not-sure' ? t.quote.fields.notSure : optionText(t, 'colors', d.color)],
                  [t.quote.fields.finish, d.finish === 'not-sure' ? t.quote.fields.notSure : optionText(t, 'finishes', d.finish)],
                  [t.quote.fields.edge, optionText(t, 'edges', d.edge)],
                  [`${t.quote.fields.width} × ${t.quote.fields.height}`, `${d.width} × ${d.height}`],
                  [t.quote.fields.quantity, d.quantity],
                  [t.quote.fields.installation, d.installation ? t.quote.installation[d.installation].title : '—'],
                  [t.quote.fields.city, d.city || '—'],
                  [t.quote.fields.timeline, d.timeline ? t.quote.timeline[d.timeline as keyof typeof t.quote.timeline] : '—'],
                ].map(([label, value]) => (
                  <div key={label} className="bg-white p-3">
                    <dt className="text-xs text-stone">{label}</dt>
                    <dd className="mt-1 text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
              {d.notes && <p className="mt-4 border-s-2 border-steel bg-paper p-4 leading-relaxed text-ink">{d.notes}</p>}
            </section>

            {d.items.length > 0 && (
              <section>
                <h3 className="eyebrow mb-3">{t.admin.quotes.listItems}</h3>
                <ul className="divide-y divide-line border border-line">
                  {d.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4 px-4 py-3">
                      <span>
                        {l(item.name)}
                        {item.note && <span className="block text-xs text-stone">{item.note}</span>}
                      </span>
                      <span className="text-stone tabular-nums">× {item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h3 className="eyebrow mb-3">{t.admin.quotes.attachments}</h3>
              {d.attachments.length ? (
                <ul className="divide-y divide-line border border-line">
                  {d.attachments.map((file) => (
                    <li key={file.name} className="flex items-center gap-3 px-4 py-3">
                      <FileText className="size-4 text-steel" aria-hidden />
                      <span className="flex-1 truncate" dir="ltr">
                        {file.name}
                      </span>
                      <span className="text-xs text-stone">{formatFileSize(file.size)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-stone">{t.quote.review.noFiles}</p>
              )}
            </section>

            <section>
              <h3 className="eyebrow mb-3">{t.admin.quotes.internalNote}</h3>
              <Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder={t.admin.quotes.internalNotePlaceholder} rows={3} />
              <Button
                size="sm"
                className="mt-3"
                disabled={note === selected.internalNote}
                loading={saving}
                onClick={() => update({ internalNote: note })}
              >
                {t.admin.common.save}
              </Button>
            </section>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleting}
        title={t.admin.common.confirmTitle}
        body={f(t.admin.common.confirmBody, { name: selected?.reference ?? '' })}
        confirmLabel={t.admin.common.confirm}
        onConfirm={remove}
        onCancel={() => setDeleting(false)}
      />
    </div>
  )
}
