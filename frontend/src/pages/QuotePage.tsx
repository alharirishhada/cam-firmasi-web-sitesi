import { PageHeader } from '@/components/ui/PageHeader'
import { QuoteWizard } from '@/features/quote/QuoteWizard'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'

export function QuotePage() {
  const { t } = useI18n()
  useDocumentMeta(t.quote.title, t.quote.intro)
  return (
    <>
      <PageHeader eyebrow={t.quote.eyebrow} title={t.quote.title} intro={t.quote.intro} crumbs={[{ label: t.quote.title }]} />
      <QuoteWizard />
    </>
  )
}
