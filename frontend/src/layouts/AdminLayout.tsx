import {
  Boxes,
  ExternalLink,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { LogoMark } from '@/components/layout/Logo'
import { PageLoader } from '@/components/ui/States'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { AdminLogin } from '@/features/admin/AdminLogin'
import { useI18n } from '@/hooks/useI18n'
import { useSiteData } from '@/hooks/useSiteData'
import { isApiEnabled } from '@/services/apiClient'
import { authApi, type AdminUser } from '@/services/authService'
import { cn } from '@/utils/cn'

type NavKey = 'dashboard' | 'products' | 'categories' | 'accessories' | 'services' | 'projects' | 'quotes' | 'messages' | 'content' | 'settings'
type GroupKey = 'catalog' | 'content' | 'inbox' | 'system'

const NAV: { group?: GroupKey; items: { key: NavKey; to: string; icon: LucideIcon }[] }[] = [
  { items: [{ key: 'dashboard', to: '/admin', icon: LayoutDashboard }] },
  {
    group: 'catalog',
    items: [
      { key: 'products', to: '/admin/products', icon: Package },
      { key: 'accessories', to: '/admin/accessories', icon: Wrench },
      { key: 'categories', to: '/admin/categories', icon: Layers },
    ],
  },
  {
    group: 'content',
    items: [
      { key: 'services', to: '/admin/services', icon: Boxes },
      { key: 'projects', to: '/admin/projects', icon: FolderKanban },
      { key: 'content', to: '/admin/content', icon: FileText },
    ],
  },
  {
    group: 'inbox',
    items: [
      { key: 'quotes', to: '/admin/quotes', icon: Inbox },
      { key: 'messages', to: '/admin/messages', icon: Mail },
    ],
  },
  { group: 'system', items: [{ key: 'settings', to: '/admin/settings', icon: Settings }] },
]

/**
 * With the API connected, the panel is only shown after the server confirms an
 * admin session; otherwise the sign-in screen is shown. Demo mode has no login.
 */
export function AdminLayout() {
  const [session, setSession] = useState<AdminUser | null | 'checking'>(isApiEnabled ? 'checking' : null)
  const { refresh: refreshSiteData } = useSiteData()
  const loggedIn = session !== null && session !== 'checking'

  useEffect(() => {
    if (!isApiEnabled) return
    authApi.me().then(setSession, () => setSession(null))
  }, [])

  // Company settings are first loaded as a visitor, without admin-only fields
  // (e.g. the quote notification email). Reload them once the admin is signed in.
  useEffect(() => {
    if (loggedIn) refreshSiteData()
  }, [loggedIn, refreshSiteData])

  if (!isApiEnabled) return <AdminPanel />
  if (session === 'checking') return <PageLoader />
  if (!session) return <AdminLogin onSuccess={setSession} />

  const logout = async () => {
    await authApi.logout().catch(() => undefined)
    setSession(null)
  }
  return <AdminPanel admin={session} onLogout={logout} />
}

function AdminPanel({ admin, onLogout }: { admin?: AdminUser; onLogout?: () => void }) {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  const current = NAV.flatMap((section) => section.items).find((item) =>
    item.to === '/admin' ? pathname === '/admin' || pathname === '/admin/' : pathname.startsWith(item.to),
  )
  useDocumentMeta(`${current ? t.admin.nav[current.key] : t.admin.title} · ${t.admin.title}`)

  const sidebar = (
    <nav aria-label={t.admin.panel} className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <LogoMark className="size-7" />
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-[0.25em]" dir="ltr">
            VITREA
          </p>
          <p className="text-[0.625rem] tracking-widest text-white/50 uppercase">{t.admin.panel}</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-5">
        {NAV.map((section, index) => (
          <div key={section.group ?? index} className="mb-5">
            {section.group && (
              <p className="mb-2 px-3 text-[0.625rem] font-medium tracking-[0.2em] text-white/35 uppercase">
                {t.admin.nav.groups[section.group]}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.key}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/admin'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2.5 text-sm transition-colors',
                        isActive ? 'bg-white text-ink' : 'text-white/70 hover:bg-white/5 hover:text-white',
                      )
                    }
                  >
                    <item.icon className="size-4" strokeWidth={1.5} aria-hidden />
                    {t.admin.nav[item.key]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 p-4">
        <Link to="/" className="flex items-center gap-2 text-xs text-white/60 hover:text-white">
          <ExternalLink className="size-3.5" aria-hidden />
          {t.admin.viewSite}
        </Link>
      </div>
    </nav>
  )

  return (
    <div className="min-h-svh bg-mist/60">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 bg-ink text-white lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} aria-label={t.common.closeMenu} />
          <aside className="relative h-full w-72 bg-ink text-white">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute end-3 top-4 p-2 text-white/70 hover:text-white"
              aria-label={t.common.closeMenu}
            >
              <X className="size-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:ps-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-line bg-white px-4 sm:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="-ms-2 p-2 text-ink lg:hidden"
            aria-label={t.common.openMenu}
            aria-expanded={open}
          >
            <Menu className="size-5" />
          </button>
          <p className="text-sm font-medium text-ink">{current ? t.admin.nav[current.key] : t.admin.title}</p>
          <div className="ms-auto flex items-center gap-3">
            {!isApiEnabled && (
              <span className="hidden items-center gap-2 border border-warning/30 bg-warning/5 px-3 py-1.5 text-xs text-warning md:flex">
                <span className="size-1.5 rounded-full bg-warning" aria-hidden />
                {t.admin.mockNotice}
              </span>
            )}
            <LanguageSwitcher />
            <span
              className="flex size-9 items-center justify-center bg-steel text-xs font-medium text-white uppercase"
              title={admin?.email}
              aria-hidden
            >
              {admin ? admin.email.slice(0, 2) : 'VA'}
            </span>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-2 p-2 text-xs text-stone hover:text-ink"
                title={t.admin.auth.logout}
              >
                <LogOut className="size-4 rtl:-scale-x-100" aria-hidden />
                <span className="hidden sm:inline">{t.admin.auth.logout}</span>
              </button>
            )}
          </div>
        </header>
        <main className="px-4 py-8 sm:px-8 lg:py-10">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
