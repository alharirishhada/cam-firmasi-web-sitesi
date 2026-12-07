import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { useI18n } from '@/hooks/useI18n'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { cn } from '@/utils/cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Slide-in panel from the inline-end edge instead of a centred dialog. */
  variant?: 'dialog' | 'drawer'
}

const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/** Accessible dialog: focus management, Escape to close, scroll lock and focus trap. */
export function Modal({ open, onClose, title, description, children, footer, size = 'md', variant = 'dialog' }: ModalProps) {
  const { t, dir } = useI18n()
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  useLockBodyScroll(open)
  useEscapeKey(open, onClose)

  useEffect(() => {
    if (!open) return
    returnFocus.current = document.activeElement as HTMLElement | null
    const frame = requestAnimationFrame(() => {
      const first = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]') ??
        panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)
      first?.focus()
    })
    return () => {
      cancelAnimationFrame(frame)
      returnFocus.current?.focus?.()
    }
  }, [open])

  const trapFocus = (event: KeyboardEvent) => {
    if (event.key !== 'Tab' || !panelRef.current) return
    const nodes = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
    if (!nodes.length) return
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const drawer = variant === 'drawer'
  const fromX = dir === 'rtl' ? '-100%' : '100%'

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={cn('fixed inset-0 z-[70] flex', drawer ? 'justify-end' : 'items-end justify-center sm:items-center sm:p-6')}>
          <motion.div
            className="absolute inset-0 bg-ink/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onKeyDown={trapFocus}
            initial={drawer ? { x: fromX } : { opacity: 0, y: 24 }}
            animate={drawer ? { x: 0 } : { opacity: 1, y: 0 }}
            exit={drawer ? { x: fromX } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative flex w-full flex-col bg-white',
              drawer ? 'h-full max-w-2xl' : cn('max-h-[92vh]', widths[size]),
            )}
          >
            <div className="flex items-start justify-between gap-6 border-b border-line px-6 py-5">
              <div>
                <h2 id={titleId} className="text-lg font-medium text-ink">
                  {title}
                </h2>
                {description && <p className="mt-1 text-sm text-stone">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="-me-2 -mt-1 p-2 text-stone transition hover:text-ink"
                aria-label={t.common.close}
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
            {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-line px-6 py-4">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
