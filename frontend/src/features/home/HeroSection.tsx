import { motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { Img } from '@/components/ui/Img'
import { IMG } from '@/data/images'
import { useI18n } from '@/hooks/useI18n'
import { useSiteData } from '@/hooks/useSiteData'
import { paths } from '@/routes/paths'

const ease = [0.22, 1, 0.36, 1] as const

export function HeroSection() {
  const { t, l } = useI18n()
  const { content } = useSiteData()
  const title = l(content.heroTitle) || t.hero.title
  const intro = l(content.heroIntro) || t.hero.intro
  const words = title.split(' ')

  return (
    <section className="relative flex min-h-svh flex-col overflow-hidden bg-ink text-white" aria-labelledby="hero-title">
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.4, ease }}
        aria-hidden
      >
        <Img src={IMG.facadeTowers} alt="" priority width={1920} wrapperClassName="size-full" />
      </motion.div>
      {/* Directional scrim keeps type legible over bright sky without flattening the photograph. */}
      <div className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/40 to-ink/30" aria-hidden />
      <div className="absolute inset-y-0 start-0 w-2/3 bg-linear-to-r from-ink/50 to-transparent rtl:bg-linear-to-l" aria-hidden />

      <div className="container-x relative flex flex-1 flex-col justify-end pt-32 pb-12 lg:pb-16">
        <motion.p
          className="eyebrow text-white/70"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease }}
        >
          {t.hero.eyebrow}
        </motion.p>

        <h1 id="hero-title" className="mt-6 max-w-5xl text-display font-light">
          {words.map((word, index) => (
            <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <motion.span
                className="inline-block"
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: 0.45 + index * 0.08, ease }}
              >
                {word}
                {index < words.length - 1 && ' '}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <motion.p
            className="max-w-xl text-base leading-relaxed text-white/75 lg:col-span-6 lg:text-lg"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease }}
          >
            {intro}
          </motion.p>
          <motion.div
            className="flex flex-wrap gap-3 lg:col-span-6 lg:justify-end"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.05, ease }}
          >
            <Button to={paths.products} variant="light" size="lg" arrow>
              {t.hero.primary}
            </Button>
            <Button to={paths.quote} variant="outline-light" size="lg">
              {t.hero.secondary}
            </Button>
          </motion.div>
        </div>

        <motion.div
          className="mt-14 flex items-center justify-between gap-6 border-t border-white/20 pt-5 text-xs text-white/55"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.3 }}
        >
          <span>{t.hero.caption}</span>
          <span className="hidden items-center gap-3 tracking-[0.2em] uppercase sm:flex">
            {t.hero.scroll}
            <span className="relative block h-8 w-px overflow-hidden bg-white/25">
              <motion.span
                className="absolute inset-x-0 top-0 h-3 bg-white"
                animate={{ y: [-12, 32] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            </span>
          </span>
        </motion.div>
      </div>
    </section>
  )
}
