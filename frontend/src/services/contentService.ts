import { faqSeed } from '@/data/faqs'
import type { CatalogKind, Category, FaqItem, Project, ProjectCategory, Service } from '@/types'
import { apiRequest, isApiEnabled } from './apiClient'
import { createCollectionApi } from './collection'
import { delay } from './mockDb'

export const faqApi = {
  list: (): Promise<FaqItem[]> => (isApiEnabled ? apiRequest<FaqItem[]>('/faqs') : delay(faqSeed)),
}

const categoryCollection = createCollectionApi<Category>('categories', '/categories', 'cat-')

export const categoriesApi = {
  ...categoryCollection,
  async byKind(kind: CatalogKind): Promise<Category[]> {
    return (await categoryCollection.list())
      .filter((category) => category.kind === kind && category.visible)
      .sort((a, b) => a.order - b.order)
  },
}

const serviceCollection = createCollectionApi<Service>('services', '/services', 'srv-')

export const servicesApi = {
  ...serviceCollection,
  async published(): Promise<Service[]> {
    return (await serviceCollection.list())
      .filter((service) => service.status === 'published')
      .sort((a, b) => a.order - b.order)
  },
}

const projectCollection = createCollectionApi<Project>('projects', '/projects', 'prj-')

export const projectsApi = {
  ...projectCollection,
  async published(category?: ProjectCategory | null): Promise<Project[]> {
    return (await projectCollection.list())
      .filter((project) => project.status === 'published' && (!category || project.category === category))
      .sort((a, b) => b.year - a.year || Number(b.featured) - Number(a.featured))
  },
  async featured(limit = 5): Promise<Project[]> {
    return (await projectsApi.published()).filter((project) => project.featured).slice(0, limit)
  },
  async bySlug(slug: string): Promise<{ project: Project; next: Project } | null> {
    const projects = await projectsApi.published()
    const index = projects.findIndex((project) => project.slug === slug)
    if (index === -1) return null
    return { project: projects[index], next: projects[(index + 1) % projects.length] }
  },
}
