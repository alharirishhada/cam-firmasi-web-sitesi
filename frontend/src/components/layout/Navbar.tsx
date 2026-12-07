import { AnimatePresence, motion } from 'framer-motion'
import { ClipboardList, Menu, Search, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { useI18n } from '@/hooks/useI18n'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { useQuoteList } from '@/hooks/useQuoteList'
import { useScrolled } from '@/hooks/useScrolled'
import { useSiteData } from '@/hooks/useSiteData'
import { LANGUAGES } from '@/locales'
import { mainNav, paths } from '@/routes/paths'
import { cn } from '@/utils/cn'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Logo } from './Logo'
import { SearchOverlay } from './SearchOverlay'

export function Navbar() {
  const { t, lang, setLang } = useI18n()
  const { settings } = useSiteData()
  const { count } = useQuoteList()
  const { pathname } = useLocation()
  const scrolled = useScrolled(40)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)

  // Close the mobile menu on navigation (state adjustment during render, no effect needed).
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMenuOpen(false)
  }

  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  useEscapeKey(menuOpen, closeMenu)
  useLockBodyScroll(menuOpen)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const transparent = pathname === paths.home && !scrolled && !menuOpen
  const tone = transparent ? 'light' : 'dark'

  const iconButton = cn(
    'relative flex size-10 items-center justify-center transition-colors',
    transparent ? 'text-white/85 hover:text-white' : 'text-ink/80 hover:text-ink',
  )

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,height] duration-500 ease-architect',
          transparent ? 'border-b border-white/15 bg-transparent' : 'border-b border-line bg-paper',
        )}
      >
        <div className={cn('container-x flex items-center gap-6 transition-[height] duration-500', scrolled ? 'h-16' : 'h-20')}>
          <Logo tone={tone} />

          <nav aria-label="Main" className="ms-auto hidden xl:block">
            <ul className="flex items-center gap-1">
              {mainNav.map((item) => (
                <li key={item.key}>
                  <NavLink
                    to={item.to}
                    end={item.to === paths.home}
                    className={({ isActive }) =>
                      cn(
                        'relative px-3 py-2 text-[0.8125rem] tracking-wide transition-colors',
                        transparent ? 'text-white/80 hover:text-white' : 'text-ink/70 hover:text-ink',
                        isActive && (transparent ? 'text-white' : 'text-ink'),
                        isActive &&
                          'after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:bg-current',
                      )
                    }
                  >
                    {t.nav[item.key]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ms-auto flex items-center gap-1 xl:ms-4">
            <div className="hidden sm:block">
              <LanguageSwitcher tone={tone} />
            </div>
            <button
              type="button"
              className={iconButton}
              onClick={() => setSearchOpen(true)}
              aria-label={t.common.search}
              title={`${t.common.search} (Ctrl K)`}
            >
              <Search className="size-[1.15rem]" />
            </button>
            <Link to={paths.quoteList} className={iconButton} aria-label={`${t.nav.quoteList} (${count})`}>
              <ClipboardList className="size-[1.15rem]" />
              {count > 0 && (
                <span className="absolute end-0.5 top-0.5 flex min-w-4 items-center justify-center bg-steel px-1 text-[0.625rem] leading-4 font-medium text-white tabular-nums">
                  {count}
                </span>
              )}
            </Link>
            <div className="ms-3 hidden md:block">
              <Button to={paths.quote} size="sm" variant={transparent ? 'light' : 'primary'}>
                {t.common.requestQuote}
              </Button>
            </div>
            <button
              type="button"
              className={cn(iconButton, 'xl:hidden')}
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t.common.closeMenu : t.common.openMenu}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-x-0 top-0 bottom-0 z-40 flex flex-col overflow-y-auto bg-paper pt-20 xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <nav aria-label="Mobile" className="container-x flex-1 py-8">
              <ul className="border-t border-line">
                {mainNav.map((item, index) => (
                  <motion.li
                    key={item.key}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * index, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="border-b border-line"
                  >
                    <NavLink
                      to={item.to}
                      end={item.to === paths.home}
                      className={({ isActive }) =>
                        cn(
                          'flex items-baseline justify-between py-4 text-3xl font-light tracking-tight',
                          isActive ? 'text-ink' : 'text-ink/70',
                        )
                      }
                    >
                      {t.nav[item.key]}
                      <span className="text-xs tabular-nums text-stone">0{index + 1}</span>
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone">
                <Link to={paths.faq} className="hover:text-ink">
                  {t.nav.faq}
                </Link>
                <Link to={paths.quoteList} className="hover:text-ink">
                  {t.nav.quoteList} ({count})
                </Link>
              </div>
            </nav>
            <div className="container-x border-t border-line py-6">
              <div className="flex items-center gap-2" role="group" aria-label={t.common.language}>
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    lang={item.code}
                    onClick={() => setLang(item.code)}
                    aria-pressed={item.code === lang}
                    className={cn(
                      'h-10 flex-1 border text-sm transition-colors',
                      item.code === lang ? 'border-ink bg-ink text-white' : 'border-line text-ink hover:border-ink',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <Button to={paths.quote} className="mt-4 w-full" arrow>
                {t.common.requestQuote}
              </Button>
              <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="mt-4 block text-center text-sm text-stone" dir="ltr">
                {settings.phone}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  )
}
