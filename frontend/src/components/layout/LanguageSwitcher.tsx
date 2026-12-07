import { AnimatePresence, motion } from 'framer-motion'
import { Check, Globe } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { useI18n } from '@/hooks/useI18n'
import { LANGUAGES } from '@/locales'
import { cn } from '@/utils/cn'

export function LanguageSwitcher({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const { lang, setLang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  const current = LANGUAGES.find((item) => item.code === lang)

  useEscapeKey(open, close)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.common.language}
        className={cn(
          'flex h-10 items-center gap-1.5 px-2 text-xs font-medium tracking-[0.14em] transition-colors',
          tone === 'light' ? 'text-white/85 hover:text-white' : 'text-ink/80 hover:text-ink',
        )}
      >
        <Globe className="size-4" aria-hidden />
        {current?.short}
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t.common.language}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="absolute end-0 top-full z-50 mt-2 w-44 border border-line bg-white py-1.5 shadow-[0_12px_32px_-12px_rgba(24,24,24,0.25)]"
          >
            {LANGUAGES.map((item) => (
              <li key={item.code} role="option" aria-selected={item.code === lang}>
                <button
                  type="button"
                  lang={item.code}
                  onClick={() => {
                    setLang(item.code)
                    setOpen(false)
                  }}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-start text-sm text-ink transition-colors hover:bg-paper"
                >
                  <span>{item.label}</span>
                  {item.code === lang ? (
                    <Check className="size-4 text-steel" aria-hidden />
                  ) : (
                    <span className="text-[0.65rem] tracking-widest text-stone">{item.short}</span>
                  )}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
