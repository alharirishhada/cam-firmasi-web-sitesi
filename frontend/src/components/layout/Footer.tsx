import { ArrowUp, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAsync } from '@/hooks/useAsync'
import { useI18n } from '@/hooks/useI18n'
import { useSiteData } from '@/hooks/useSiteData'
import { categoriesApi } from '@/services/contentService'
import { mainNav, paths } from '@/routes/paths'
import { Logo } from './Logo'
import { SocialLinks } from './SocialLinks'

export function Footer() {
  const { t, l } = useI18n()
  const { settings } = useSiteData()
  const { data: categories } = useAsync(() => categoriesApi.byKind('product'), [])
  const year = new Date().getFullYear()

  const linkClass = 'text-sm text-white/65 transition-colors hover:text-white'

  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-4">
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">{t.footer.tagline}</p>
          <p className="eyebrow mt-10 text-white/40">{t.footer.follow}</p>
          <SocialLinks social={settings.social} className="mt-4" />
        </div>

        <nav aria-label={t.footer.explore} className="lg:col-span-2">
          <h2 className="eyebrow text-white/40">{t.footer.explore}</h2>
          <ul className="mt-5 space-y-3">
            {mainNav.slice(1).map((item) => (
              <li key={item.key}>
                <Link to={item.to} className={linkClass}>
                  {t.nav[item.key]}
                </Link>
              </li>
            ))}
            <li>
              <Link to={paths.faq} className={linkClass}>
                {t.nav.faq}
              </Link>
            </li>
            <li>
              <Link to={paths.quote} className={linkClass}>
                {t.common.requestQuote}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={t.footer.productRange} className="lg:col-span-2">
          <h2 className="eyebrow text-white/40">{t.footer.productRange}</h2>
          <ul className="mt-5 space-y-3">
            {(categories ?? []).map((category) => (
              <li key={category.id}>
                <Link
                  to={category.slug === 'accessories' ? paths.accessories : `${paths.products}?category=${category.slug}`}
                  className={linkClass}
                >
                  {l(category.name)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-2 lg:col-span-4">
          <h2 className="eyebrow text-white/40">{t.footer.contact}</h2>
          <ul className="mt-5 space-y-4 text-sm text-white/65">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-white/40" aria-hidden />
              <a href={settings.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {l(settings.address)}
              </a>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-white/40" aria-hidden />
              <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="hover:text-white" dir="ltr">
                {settings.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-white/40" aria-hidden />
              <a href={`mailto:${settings.email}`} className="hover:text-white">
                {settings.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-white/40" aria-hidden />
              <span>
                <span className="block text-white/40">{t.footer.hours}</span>
                {l(settings.hours)}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-4 py-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.legalName}. {t.footer.rights}
          </p>
          <div className="flex items-center gap-6">
            <Link to={paths.admin} className="hover:text-white">
              {t.nav.admin}
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2 hover:text-white"
            >
              {t.footer.backToTop}
              <ArrowUp className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
