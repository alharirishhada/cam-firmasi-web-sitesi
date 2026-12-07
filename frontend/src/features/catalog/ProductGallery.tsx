import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { useCallback, useEffect, useState, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { Img } from '@/components/ui/Img'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { useI18n } from '@/hooks/useI18n'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { cn } from '@/utils/cn'
import { imageUrl } from '@/utils/image'

interface ProductGalleryProps {
  images: string[]
  alt: string
}

/** Large gallery with cursor-following zoom on desktop and a full-screen lightbox. */
export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const { t, f, dir } = useI18n()
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const [lightbox, setLightbox] = useState(false)
  const total = images.length
  const current = images[Math.min(index, total - 1)]

  const step = useCallback((delta: number) => setIndex((value) => (value + delta + total) % total), [total])
  const closeLightbox = useCallback(() => setLightbox(false), [])

  useLockBodyScroll(lightbox)
  useEscapeKey(lightbox, closeLightbox)

  useEffect(() => {
    if (!lightbox) return
    const onKey = (event: KeyboardEvent) => {
      const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
      const backward = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
      if (event.key === forward) step(1)
      if (event.key === backward) step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox, step, dir])

  const onMove = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    setZoom({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    })
  }

  if (!current) return null

  return (
    <div>
      <button
        type="button"
        onClick={() => setLightbox(true)}
        onMouseMove={onMove}
        onMouseLeave={() => setZoom(null)}
        className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-mist sm:aspect-square lg:aspect-[5/6]"
        aria-label={`${alt} — ${f(t.product.imageOf, { index: index + 1, total })}`}
      >
        <Img
          key={current}
          src={current}
          alt={alt}
          priority
          width={1600}
          sizes="(min-width: 1024px) 55vw, 100vw"
          wrapperClassName="absolute inset-0"
          className="transition-transform duration-300 ease-out"
          style={
            zoom
              ? { transform: 'scale(2)', transformOrigin: `${zoom.x}% ${zoom.y}%` }
              : { transform: 'scale(1)', transformOrigin: 'center' }
          }
        />
        <span className="pointer-events-none absolute end-4 bottom-4 flex items-center gap-2 bg-white/95 px-3 py-2 text-[0.6875rem] text-ink opacity-100 transition-opacity group-hover:opacity-0">
          <Maximize2 className="size-3.5" aria-hidden />
          {t.product.zoomHint}
        </span>
      </button>

      {total > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {images.map((image, imageIndex) => (
            <li key={image + imageIndex}>
              <button
                type="button"
                onClick={() => setIndex(imageIndex)}
                aria-label={f(t.product.imageOf, { index: imageIndex + 1, total })}
                aria-current={imageIndex === index}
                className={cn(
                  'relative block aspect-square w-full overflow-hidden border transition',
                  imageIndex === index ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100',
                )}
              >
                <Img src={image} alt="" width={240} sizes="120px" wrapperClassName="absolute inset-0" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {createPortal(
        <AnimatePresence>
          {lightbox && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={alt}
              className="fixed inset-0 z-[75] flex flex-col bg-ink"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex items-center justify-between px-5 py-4 text-sm text-white/70">
                <span className="tabular-nums">{f(t.product.imageOf, { index: index + 1, total })}</span>
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="p-2 text-white/80 hover:text-white"
                  aria-label={t.common.close}
                  autoFocus
                >
                  <X className="size-6" />
                </button>
              </div>
              <div className="relative flex flex-1 items-center justify-center px-4 pb-8 sm:px-16">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={current}
                    src={imageUrl(current, 2000, 80)}
                    alt={alt}
                    className="max-h-full max-w-full object-contain"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  />
                </AnimatePresence>
                {total > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      className="absolute start-2 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center border border-white/20 text-white hover:bg-white hover:text-ink sm:start-4"
                      aria-label={t.common.previous}
                    >
                      <ChevronLeft className="size-5 rtl:-scale-x-100" />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      className="absolute end-2 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center border border-white/20 text-white hover:bg-white hover:text-ink sm:end-4"
                      aria-label={t.common.next}
                    >
                      <ChevronRight className="size-5 rtl:-scale-x-100" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}
