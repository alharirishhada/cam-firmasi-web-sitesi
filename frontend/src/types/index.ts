export type Language = 'en' | 'tr' | 'ar'

/** A string available in every supported language. */
export type LocalizedText = Record<Language, string>

export interface Entity {
  id: string
  createdAt: string
  updatedAt: string
}

/* ----------------------------------------------------------------------------
 * Catalog
 * ------------------------------------------------------------------------- */

export type GlassCategorySlug =
  | 'tempered'
  | 'laminated'
  | 'insulated'
  | 'decorative'
  | 'shower'
  | 'mirrors'
  | 'accessories'
  | 'custom'

export type AccessoryCategorySlug =
  | 'hinges'
  | 'handles'
  | 'clamps'
  | 'profiles'
  | 'sliding'
  | 'shower-accessories'
  | 'mounting'

export type CatalogKind = 'product' | 'accessory'

export interface Category extends Entity {
  slug: string
  kind: CatalogKind
  name: LocalizedText
  description: LocalizedText
  image: string
  order: number
  visible: boolean
}

export type SpecKey =
  | 'standard'
  | 'maxSize'
  | 'minSize'
  | 'thickness'
  | 'uValue'
  | 'lightTransmission'
  | 'solarFactor'
  | 'acousticRating'
  | 'impactClass'
  | 'strength'
  | 'interlayer'
  | 'spacer'
  | 'gasFill'
  | 'edgeWork'
  | 'material'
  | 'finish'
  | 'loadCapacity'
  | 'glassThickness'
  | 'openingAngle'
  | 'warranty'
  | 'testedCycles'
  | 'length'

export interface Spec {
  key: SpecKey
  value: string
}

export type PublishStatus = 'published' | 'draft'

interface CatalogItemBase extends Entity {
  slug: string
  sku: string
  name: LocalizedText
  summary: LocalizedText
  description: LocalizedText
  images: string[]
  specs: Spec[]
  finishes: string[]
  featured: boolean
  status: PublishStatus
}

export interface Product extends CatalogItemBase {
  kind: 'product'
  category: GlassCategorySlug
  thicknesses: number[]
  colors: string[]
  applications: string[]
  customizations: string[]
}

export interface Accessory extends CatalogItemBase {
  kind: 'accessory'
  category: AccessoryCategorySlug
  materials: string[]
  /** Compatible glass thicknesses in millimetres. */
  glassThicknesses: number[]
}

export type CatalogItem = Product | Accessory

export type SortOption = 'featured' | 'name-asc' | 'name-desc' | 'newest'

export interface CatalogQuery {
  search?: string
  category?: string
  filters?: Record<string, string[]>
  sort?: SortOption
}

/* ----------------------------------------------------------------------------
 * Services & projects
 * ------------------------------------------------------------------------- */

export interface Service extends Entity {
  slug: string
  icon: 'factory' | 'scissors' | 'hard-hat' | 'building' | 'compass'
  name: LocalizedText
  summary: LocalizedText
  description: LocalizedText
  capabilities: LocalizedText[]
  image: string
  order: number
  status: PublishStatus
}

export type ProjectCategory = 'residential' | 'commercial' | 'office' | 'interior'

export interface Project extends Entity {
  slug: string
  title: LocalizedText
  category: ProjectCategory
  location: LocalizedText
  year: number
  client: string
  area: string
  summary: LocalizedText
  description: LocalizedText
  materials: LocalizedText[]
  /** Slugs of catalog products used in the project. */
  products: string[]
  cover: string
  gallery: string[]
  featured: boolean
  status: PublishStatus
}

/* ----------------------------------------------------------------------------
 * Requests & messages
 * ------------------------------------------------------------------------- */

export type QuoteStatus = 'new' | 'reviewing' | 'quoted' | 'won' | 'closed'

export type InstallationOption = 'supply' | 'install' | 'survey'

export interface QuoteListItem {
  id: string
  kind: CatalogKind
  slug: string
  name: LocalizedText
  image: string
  quantity: number
  note: string
}

export interface QuoteAttachment {
  name: string
  size: number
  type: string
}

export interface QuoteRequestInput {
  glassType: string
  thickness: string
  color: string
  finish: string
  edge: string
  width: string
  height: string
  quantity: string
  installation: InstallationOption | ''
  city: string
  timeline: string
  notes: string
  attachments: QuoteAttachment[]
  name: string
  company: string
  email: string
  phone: string
  contactMethod: 'email' | 'phone' | 'whatsapp'
  consent: boolean
  items: QuoteListItem[]
}

export interface QuoteRequest extends Entity {
  reference: string
  status: QuoteStatus
  data: Omit<QuoteRequestInput, 'consent'>
  internalNote: string
}

export type MessageStatus = 'unread' | 'read' | 'archived'

export interface ContactMessageInput {
  name: string
  email: string
  phone: string
  subject: string
  message: string
}

export interface ContactMessage extends Entity, ContactMessageInput {
  status: MessageStatus
}

/* ----------------------------------------------------------------------------
 * Site content & settings
 * ------------------------------------------------------------------------- */

export interface SiteContent extends Entity {
  heroTitle: LocalizedText
  heroIntro: LocalizedText
  aboutIntro: LocalizedText
  announcement: LocalizedText
  showAnnouncement: boolean
}

export interface SiteSettings extends Entity {
  companyName: string
  legalName: string
  email: string
  phone: string
  whatsapp: string
  address: LocalizedText
  hours: LocalizedText
  mapUrl: string
  social: {
    instagram: string
    linkedin: string
    facebook: string
    youtube: string
  }
  defaultLanguage: Language
  quoteNotificationEmail: string
}

export interface FaqItem {
  id: string
  group: 'products' | 'orders' | 'installation' | 'general'
  question: LocalizedText
  answer: LocalizedText
}

export interface Paginated<T> {
  items: T[]
  total: number
}
