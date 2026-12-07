import type { SiteContent, SiteSettings } from '@/types'
import { seedMeta, t3 } from './helpers'

const empty = t3('', '', '')

/** Editable homepage copy. Empty values fall back to the translation dictionaries. */
export const contentSeed: SiteContent = {
  ...seedMeta('content', 30),
  heroTitle: empty,
  heroIntro: empty,
  aboutIntro: empty,
  announcement: t3(
    'New: structural SGP balustrades now produced in-house — ask for samples.',
    'Yeni: yapısal SGP korkuluklar artık kendi tesisimizde üretiliyor — numune isteyin.',
    'جديد: درابزين SGP الإنشائي يُنتج الآن في مصنعنا — اطلب العينات.',
  ),
  showAnnouncement: false,
}

export const settingsSeed: SiteSettings = {
  ...seedMeta('settings', 30),
  companyName: 'Vitrea Glass Works',
  legalName: 'Vitrea Cam Sanayi ve Ticaret A.Ş.',
  email: 'info@vitrea-glass.example',
  phone: '+90 216 555 01 42',
  whatsapp: '+90 532 555 01 42',
  address: t3(
    'Organize Sanayi Bölgesi, 4. Cadde No:12, 34956 Tuzla, Istanbul, Türkiye',
    'Organize Sanayi Bölgesi, 4. Cadde No:12, 34956 Tuzla, İstanbul, Türkiye',
    'المنطقة الصناعية المنظمة، الشارع الرابع رقم 12، 34956 توزلا، إسطنبول، تركيا',
  ),
  hours: t3(
    'Mon – Fri 08:30 – 18:00 · Sat 09:00 – 14:00',
    'Pzt – Cum 08:30 – 18:00 · Cmt 09:00 – 14:00',
    'الإثنين – الجمعة 08:30 – 18:00 · السبت 09:00 – 14:00',
  ),
  mapUrl: 'https://www.openstreetmap.org/search?query=Tuzla%20Organize%20Sanayi%20B%C3%B6lgesi',
  social: {
    instagram: 'https://instagram.com/',
    linkedin: 'https://www.linkedin.com/',
    facebook: 'https://facebook.com/',
    youtube: 'https://youtube.com/',
  },
  defaultLanguage: 'en',
  quoteNotificationEmail: 'quotes@vitrea-glass.example',
}
