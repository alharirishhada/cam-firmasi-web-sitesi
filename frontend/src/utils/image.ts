const UNSPLASH_HOST = 'https://images.unsplash.com/'
const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/

/**
 * Builds an optimised URL for remote photography: Unsplash photos and images
 * uploaded to Cloudinary are resized by their CDN. Other URLs are returned untouched.
 */
export function imageUrl(src: string, width = 1200, quality = 72): string {
  if (src.startsWith(UNSPLASH_HOST)) {
    const base = src.split('?')[0]
    return `${base}?auto=format&fit=crop&w=${width}&q=${quality}`
  }
  const cloudinary = src.match(CLOUDINARY_UPLOAD)
  if (cloudinary) {
    // f_auto: best format for the browser (WebP/AVIF), q_auto: automatic quality, c_limit: never upscale
    return `${cloudinary[1]}f_auto,q_auto,w_${width},c_limit/${cloudinary[2]}`
  }
  return src
}

/** Responsive srcset for remote photography; empty for local/data URLs. */
export function imageSrcSet(src: string, widths = [480, 768, 1080, 1440, 1920]): string | undefined {
  if (!src.startsWith(UNSPLASH_HOST) && !CLOUDINARY_UPLOAD.test(src)) return undefined
  return widths.map((w) => `${imageUrl(src, w)} ${w}w`).join(', ')
}

export const photo = (id: string) => `${UNSPLASH_HOST}photo-${id}`
