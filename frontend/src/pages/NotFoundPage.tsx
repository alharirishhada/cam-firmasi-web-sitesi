import { Button } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { IMG } from '@/data/images'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useI18n } from '@/hooks/useI18n'
import { paths } from '@/routes/paths'

export function NotFoundPage() {
  const { t } = useI18n()
  useDocumentMeta(t.notFound.code)

  return (
    <section className="relative flex min-h-[85vh] items-end overflow-hidden bg-ink text-white">
      <Img src={IMG.glassReflection} alt="" width={1920} priority wrapperClassName="absolute inset-0" className="opacity-35" />
      <div className="container-x relative pt-40 pb-16 lg:pb-24">
        <p className="eyebrow text-white/60">{t.notFound.code}</p>
        <h1 className="mt-6 max-w-4xl text-display font-light text-balance">{t.notFound.title}</h1>
        <p className="mt-6 max-w-xl text-white/70">{t.notFound.body}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button to={paths.home} variant="light" arrow>
            {t.notFound.home}
          </Button>
          <Button to={paths.products} variant="outline-light">
            {t.notFound.products}
          </Button>
        </div>
      </div>
    </section>
  )
}
