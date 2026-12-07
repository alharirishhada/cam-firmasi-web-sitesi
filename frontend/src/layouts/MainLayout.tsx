import { X } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { PageLoader } from '@/components/ui/States'
import { useI18n } from '@/hooks/useI18n'
import { useSiteData } from '@/hooks/useSiteData'

function AnnouncementBar() {
  const { content } = useSiteData()
  const { l, t } = useI18n()
  const [dismissed, setDismissed] = useState(false)
  const text = l(content.announcement)

  if (!content.showAnnouncement || !text || dismissed) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-steel text-white">
      <div className="container-x flex items-center gap-4 py-3 text-sm">
        <p className="flex-1">{text}</p>
        <button type="button" onClick={() => setDismissed(true)} aria-label={t.common.close} className="p-1 opacity-80 hover:opacity-100">
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}

export function MainLayout() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only z-[90] bg-ink px-4 py-3 text-sm text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t.common.skipToContent}
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <AnnouncementBar />
    </div>
  )
}
