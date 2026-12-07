import { Archive, ArchiveRestore, ArrowLeft, Mail, MailOpen, Reply, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { AdminPageHeader, Badge } from '@/features/admin/AdminUi'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { useToast } from '@/hooks/useToast'
import { messagesApi } from '@/services/inboxService'
import type { ContactMessage, MessageStatus } from '@/types'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'

type Folder = 'inbox' | 'unread' | 'archived'

export function MessagesAdminPage() {
  const { t, f, lang } = useI18n()
  const { notify } = useToast()
  const { data: messages, loading, error, reload } = useAsync(() => messagesApi.list(), [])
  const [folder, setFolder] = useState<Folder>('inbox')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const subjects = t.contact.form.subjects as Record<string, string>
  const needle = search.trim().toLocaleLowerCase()
  const rows = (messages ?? []).filter((message) => {
    const inFolder =
      folder === 'archived' ? message.status === 'archived' : folder === 'unread' ? message.status === 'unread' : message.status !== 'archived'
    return inFolder && (!needle || `${message.name} ${message.email} ${message.message}`.toLocaleLowerCase().includes(needle))
  })
  const selected = messages?.find((message) => message.id === selectedId) ?? null
  const unreadCount = (messages ?? []).filter((message) => message.status === 'unread').length

  const setStatus = async (message: ContactMessage, status: MessageStatus, silent = false) => {
    await messagesApi.update(message.id, { status })
    if (!silent) notify(t.admin.common.saved)
    reload()
  }

  const open = (message: ContactMessage) => {
    setSelectedId(message.id)
    if (message.status === 'unread') void setStatus(message, 'read', true)
  }

  const remove = async () => {
    if (!selected) return
    await messagesApi.remove(selected.id)
    notify(t.admin.common.deleted)
    setDeleting(false)
    setSelectedId(null)
    reload()
  }

  const folders: { key: Folder; label: string; count?: number }[] = [
    { key: 'inbox', label: t.admin.nav.groups.inbox },
    { key: 'unread', label: t.admin.messages.statuses.unread, count: unreadCount },
    { key: 'archived', label: t.admin.messages.statuses.archived },
  ]

  return (
    <div>
      <AdminPageHeader title={t.admin.messages.title} />
      {error ? (
        <ErrorState onRetry={reload} />
      ) : (
        <div className="grid min-h-[36rem] border border-line bg-white lg:grid-cols-[22rem_1fr]">
          <div className={cn('flex flex-col border-line lg:border-e', selected && 'hidden lg:flex')}>
            <div className="space-y-3 border-b border-line p-3">
              <div className="flex gap-1" role="tablist">
                {folders.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={folder === item.key}
                    onClick={() => setFolder(item.key)}
                    className={cn(
                      'flex flex-1 items-center justify-center gap-1.5 px-2 py-2 text-xs transition-colors',
                      folder === item.key ? 'bg-ink text-white' : 'text-stone hover:bg-mist',
                    )}
                  >
                    {item.label}
                    {!!item.count && <span className="bg-steel px-1.5 text-[0.625rem] text-white tabular-nums">{item.count}</span>}
                  </button>
                ))}
              </div>
              <label className="relative block">
                <span className="sr-only">{t.common.search}</span>
                <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-stone" aria-hidden />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t.admin.common.search}
                  className="field-input h-9 ps-9"
                />
              </label>
            </div>
            <ul className="flex-1 divide-y divide-line overflow-y-auto">
              {loading && !messages && <li className="p-6 text-sm text-stone">{t.common.loading}</li>}
              {messages && rows.length === 0 && <li className="p-6 text-sm text-stone">{t.admin.common.noRecords}</li>}
              {rows.map((message) => (
                <li key={message.id}>
                  <button
                    type="button"
                    onClick={() => open(message)}
                    className={cn(
                      'block w-full px-4 py-4 text-start transition-colors hover:bg-paper',
                      selectedId === message.id && 'bg-paper',
                    )}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className={cn('truncate text-sm', message.status === 'unread' ? 'font-semibold text-ink' : 'text-ink')}>
                        {message.status === 'unread' && <span className="me-2 inline-block size-1.5 rounded-full bg-steel align-middle" aria-hidden />}
                        {message.name}
                      </span>
                      <span className="shrink-0 text-[0.6875rem] text-stone">{formatDate(message.createdAt, lang, { day: 'numeric', month: 'short' })}</span>
                    </span>
                    <span className="mt-1 block text-xs text-steel">{subjects[message.subject] ?? message.subject}</span>
                    <span className="mt-1 line-clamp-2 block text-xs text-stone">{message.message}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className={cn('flex flex-col', !selected && 'hidden lg:flex')}>
            {selected ? (
              <>
                <div className="flex flex-wrap items-center gap-1 border-b border-line p-3">
                  <button type="button" onClick={() => setSelectedId(null)} className="p-2 text-stone hover:text-ink lg:hidden" aria-label={t.common.back}>
                    <ArrowLeft className="size-4 rtl:-scale-x-100" />
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={selected.status === 'unread' ? <MailOpen className="size-4" aria-hidden /> : <Mail className="size-4" aria-hidden />}
                    onClick={() => setStatus(selected, selected.status === 'unread' ? 'read' : 'unread')}
                  >
                    {selected.status === 'unread' ? t.admin.messages.markRead : t.admin.messages.markUnread}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={selected.status === 'archived' ? <ArchiveRestore className="size-4" aria-hidden /> : <Archive className="size-4" aria-hidden />}
                    onClick={() => setStatus(selected, selected.status === 'archived' ? 'read' : 'archived')}
                  >
                    {selected.status === 'archived' ? t.admin.messages.unarchive : t.admin.messages.archive}
                  </Button>
                  <Button variant="ghost" size="sm" icon={<Trash2 className="size-4" aria-hidden />} onClick={() => setDeleting(true)}>
                    {t.admin.common.delete}
                  </Button>
                </div>
                <article className="flex-1 p-6 lg:p-10">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-steel">{subjects[selected.subject] ?? selected.subject}</p>
                      <h2 className="mt-1 text-2xl font-light text-ink">{selected.name}</h2>
                      <p className="mt-1 text-sm text-stone">
                        {selected.email}
                        {selected.phone && (
                          <>
                            {' · '}
                            <span dir="ltr">{selected.phone}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="text-end">
                      <Badge tone={selected.status === 'unread' ? 'info' : 'neutral'}>{t.admin.messages.statuses[selected.status]}</Badge>
                      <p className="mt-2 text-xs text-stone">{formatDate(selected.createdAt, lang, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    </div>
                  </div>
                  <p className="mt-8 max-w-2xl text-base leading-relaxed whitespace-pre-line text-ink">{selected.message}</p>
                  <Button
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${subjects[selected.subject] ?? selected.subject}`)}`}
                    className="mt-10"
                    icon={<Reply className="size-4 rtl:-scale-x-100" aria-hidden />}
                  >
                    {t.admin.messages.reply}
                  </Button>
                </article>
              </>
            ) : (
              <EmptyState className="m-6 flex-1 justify-center border-0" icon={<Mail className="size-5" aria-hidden />} title={t.admin.messages.select} />
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleting}
        title={t.admin.common.confirmTitle}
        body={f(t.admin.common.confirmBody, { name: selected?.name ?? '' })}
        confirmLabel={t.admin.common.confirm}
        onConfirm={remove}
        onCancel={() => setDeleting(false)}
      />
    </div>
  )
}
