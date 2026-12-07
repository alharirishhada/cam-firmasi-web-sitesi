import { ArrowRight, FolderKanban, Inbox, Mail, Package, Plus, Settings, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorState, Skeleton } from '@/components/ui/States'
import { AdminCard, AdminPageHeader, Badge } from '@/features/admin/AdminUi'
import { QuotesChart } from '@/features/admin/QuotesChart'
import { QUOTE_STATUSES, QUOTE_TONES } from '@/features/admin/quoteStatus'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { productsApi } from '@/services/catalogService'
import { projectsApi } from '@/services/contentService'
import { messagesApi, quotesApi } from '@/services/inboxService'
import { formatDate } from '@/utils/format'

async function loadDashboard() {
  const [quotes, messages, products, projects] = await Promise.all([
    quotesApi.list(),
    messagesApi.list(),
    productsApi.list(),
    projectsApi.list(),
  ])
  return { quotes, messages, products, projects }
}

function Kpi({ label, value, icon: Icon, to }: { label: string; value: number; icon: LucideIcon; to: string }) {
  return (
    <Link to={to} className="group flex flex-col justify-between gap-6 border border-line bg-white p-5 transition-colors hover:border-ink">
      <div className="flex items-center justify-between">
        <span className="text-xs text-stone">{label}</span>
        <Icon className="size-4 text-stone transition-colors group-hover:text-steel" strokeWidth={1.5} aria-hidden />
      </div>
      <span className="text-4xl font-light tracking-tight text-ink tabular-nums">{value}</span>
    </Link>
  )
}

export function DashboardPage() {
  const { t, lang } = useI18n()
  const { data, error, reload } = useAsync(loadDashboard, [])
  const d = t.admin.dashboard

  if (error) return <ErrorState onRetry={reload} />

  const quotes = data?.quotes ?? []
  const messages = data?.messages ?? []

  return (
    <div>
      <AdminPageHeader title={d.title} description={d.greeting} />

      {!data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi label={d.kpis.newQuotes} value={quotes.filter((quote) => quote.status === 'new').length} icon={Inbox} to="/admin/quotes" />
          <Kpi label={d.kpis.unread} value={messages.filter((message) => message.status === 'unread').length} icon={Mail} to="/admin/messages" />
          <Kpi
            label={d.kpis.products}
            value={data.products.filter((product) => product.status === 'published').length}
            icon={Package}
            to="/admin/products"
          />
          <Kpi label={d.kpis.projects} value={data.projects.length} icon={FolderKanban} to="/admin/projects" />
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">{data ? <QuotesChart quotes={quotes} /> : <Skeleton className="h-72" />}</div>
        <AdminCard title={d.pipeline}>
          <ul className="divide-y divide-line">
            {QUOTE_STATUSES.map((status) => (
              <li key={status} className="flex items-center justify-between px-5 py-3.5">
                <Badge tone={QUOTE_TONES[status]}>{t.admin.quotes.statuses[status]}</Badge>
                <span className="text-lg font-light text-ink tabular-nums">
                  {quotes.filter((quote) => quote.status === status).length}
                </span>
              </li>
            ))}
          </ul>
        </AdminCard>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <AdminCard
          title={d.recentQuotes}
          className="xl:col-span-2"
          actions={
            <Link to="/admin/quotes" className="flex items-center gap-1 text-xs text-steel hover:underline">
              {t.common.viewAll}
              <ArrowRight className="size-3 rtl:-scale-x-100" aria-hidden />
            </Link>
          }
        >
          <ul className="divide-y divide-line">
            {quotes.slice(0, 5).map((quote) => (
              <li key={quote.id} className="flex items-center gap-4 px-5 py-3.5 text-sm">
                <span className="w-24 shrink-0 font-medium text-ink tabular-nums" dir="ltr">
                  {quote.reference}
                </span>
                <span className="min-w-0 flex-1 truncate text-ink">
                  {quote.data.name}
                  {quote.data.company && <span className="text-stone"> · {quote.data.company}</span>}
                </span>
                <Badge tone={QUOTE_TONES[quote.status]}>{t.admin.quotes.statuses[quote.status]}</Badge>
                <span className="hidden w-24 text-end text-xs text-stone sm:block">{formatDate(quote.createdAt, lang)}</span>
              </li>
            ))}
          </ul>
        </AdminCard>

        <div className="space-y-6">
          <AdminCard
            title={d.recentMessages}
            actions={
              <Link to="/admin/messages" className="flex items-center gap-1 text-xs text-steel hover:underline">
                {t.common.viewAll}
                <ArrowRight className="size-3 rtl:-scale-x-100" aria-hidden />
              </Link>
            }
          >
            <ul className="divide-y divide-line">
              {messages
                .filter((message) => message.status !== 'archived')
                .slice(0, 3)
                .map((message) => (
                  <li key={message.id} className="px-5 py-3.5">
                    <p className="flex items-center gap-2 text-sm text-ink">
                      {message.status === 'unread' && <span className="size-1.5 rounded-full bg-steel" aria-label={t.admin.messages.statuses.unread} />}
                      {message.name}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-stone">{message.message}</p>
                  </li>
                ))}
            </ul>
          </AdminCard>

          <AdminCard title={d.quickLinks}>
            <ul className="divide-y divide-line text-sm">
              {[
                { to: '/admin/products', label: `${t.admin.common.add} — ${t.admin.nav.products}`, icon: Plus },
                { to: '/admin/projects', label: `${t.admin.common.add} — ${t.admin.nav.projects}`, icon: Plus },
                { to: '/admin/settings', label: t.admin.nav.settings, icon: Settings },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="flex items-center gap-3 px-5 py-3 text-ink hover:bg-paper">
                    <link.icon className="size-4 text-stone" aria-hidden />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </AdminCard>
        </div>
      </div>
    </div>
  )
}
