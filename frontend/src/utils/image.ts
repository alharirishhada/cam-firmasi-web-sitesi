const UNSPLASH_HOST = 'https://images.unsplash.com/'

/** Builds an optimised Unsplash URL from a photo id ("photo-…") or returns other URLs untouched. */
export function imageUrl(src: string, width = 1200, quality = 72): string {
  if (!src.startsWith(UNSPLASH_HOST)) return src
  const base = src.split('?')[0]
  return `${base}?auto=format&fit=crop&w=${width}&q=${quality}`
}

/** Responsive srcset for remote photography; empty for local/data URLs. */
export function imageSrcSet(src: string, widths = [480, 768, 1080, 1440, 1920]): string | undefined {
  if (!src.startsWith(UNSPLASH_HOST)) return undefined
  return widths.map((w) => `${imageUrl(src, w)} ${w}w`).join(', ')
}

export const photo = (id: string) => `${UNSPLASH_HOST}photo-${id}`
