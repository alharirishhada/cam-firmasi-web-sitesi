import { ImageOff } from 'lucide-react'
import { useState, type ImgHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import { imageSrcSet, imageUrl } from '@/utils/image'

interface ImgProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string
  alt: string
  /** Rendered width hint for the default `src` (srcset covers responsive sizes). */
  width?: number
  /** Eager-load above-the-fold imagery. */
  priority?: boolean
  sizes?: string
  wrapperClassName?: string
}

/**
 * Optimised image: responsive srcset, native lazy loading, fade-in on load and
 * a neutral fallback if the source fails.
 */
export function Img({
  src,
  alt,
  width = 1200,
  priority = false,
  sizes = '100vw',
  className,
  wrapperClassName,
  ...rest
}: ImgProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  // Callers often position the wrapper themselves (absolute inset-0); `relative` must not override that.
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(wrapperClassName ?? '')

  return (
    <span className={cn(!positioned && 'relative', 'block overflow-hidden bg-mist', wrapperClassName)}>
      {status === 'error' ? (
        <span className="absolute inset-0 flex items-center justify-center text-stone/60">
          <ImageOff className="size-6" aria-hidden />
          <span className="sr-only">{alt}</span>
        </span>
      ) : (
        <img
          src={imageUrl(src, width)}
          srcSet={imageSrcSet(src)}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={cn(
            'size-full object-cover transition-opacity duration-700 ease-architect',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
            className,
          )}
          {...rest}
        />
      )}
    </span>
  )
}
