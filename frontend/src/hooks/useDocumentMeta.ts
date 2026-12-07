import { useEffect } from 'react'
import { useI18n } from './useI18n'

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.content = content
}

/** Sets the page title and description for SEO and social sharing. */
export function useDocumentMeta(title?: string, description?: string) {
  const { t } = useI18n()
  const siteName = t.meta.siteName
  const fullTitle = title ? `${title} — ${siteName}` : `${siteName} — ${t.hero.title}`
  const desc = description || t.meta.defaultDescription

  useEffect(() => {
    document.title = fullTitle
    setMeta('meta[name="description"]', 'name', 'description', desc)
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle)
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc)
  }, [fullTitle, desc])
}
