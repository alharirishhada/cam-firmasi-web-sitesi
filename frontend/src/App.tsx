import { MotionConfig } from 'framer-motion'
import { RouterProvider } from 'react-router-dom'
import { QuoteListProvider } from '@/features/quote/QuoteListProvider'
import { SiteDataProvider } from '@/features/site/SiteDataProvider'
import { ToastProvider } from '@/features/toast/ToastProvider'
import { I18nProvider } from '@/locales/I18nProvider'
import { router } from '@/routes'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <I18nProvider>
        <SiteDataProvider>
          <QuoteListProvider>
            <ToastProvider>
              <RouterProvider router={router} />
            </ToastProvider>
          </QuoteListProvider>
        </SiteDataProvider>
      </I18nProvider>
    </MotionConfig>
  )
}
