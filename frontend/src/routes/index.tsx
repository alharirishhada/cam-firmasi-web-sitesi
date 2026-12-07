import { lazy, type ComponentType } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from '@/layouts/AdminLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { RootLayout } from '@/layouts/RootLayout'

/** Code-splits each page; pages use named exports. */
function page<K extends string>(loader: () => Promise<Record<K, ComponentType>>, name: K) {
  const Component: ComponentType = lazy(() => loader().then((module) => ({ default: module[name] as ComponentType })))
  return <Component />
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { index: true, element: page(() => import('@/pages/HomePage'), 'HomePage') },
          { path: 'products', element: page(() => import('@/pages/ProductsPage'), 'ProductsPage') },
          { path: 'products/:slug', element: page(() => import('@/pages/ProductDetailPage'), 'ProductDetailPage') },
          { path: 'accessories', element: page(() => import('@/pages/AccessoriesPage'), 'AccessoriesPage') },
          {
            path: 'accessories/:slug',
            element: page(() => import('@/pages/AccessoryDetailPage'), 'AccessoryDetailPage'),
          },
          { path: 'services', element: page(() => import('@/pages/ServicesPage'), 'ServicesPage') },
          { path: 'projects', element: page(() => import('@/pages/ProjectsPage'), 'ProjectsPage') },
          { path: 'projects/:slug', element: page(() => import('@/pages/ProjectDetailPage'), 'ProjectDetailPage') },
          { path: 'about', element: page(() => import('@/pages/AboutPage'), 'AboutPage') },
          { path: 'contact', element: page(() => import('@/pages/ContactPage'), 'ContactPage') },
          { path: 'faq', element: page(() => import('@/pages/FaqPage'), 'FaqPage') },
          { path: 'quote', element: page(() => import('@/pages/QuotePage'), 'QuotePage') },
          { path: 'quote-list', element: page(() => import('@/pages/QuoteListPage'), 'QuoteListPage') },
          { path: '*', element: page(() => import('@/pages/NotFoundPage'), 'NotFoundPage') },
        ],
      },
      {
        path: 'admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: page(() => import('@/pages/admin/DashboardPage'), 'DashboardPage') },
          { path: 'products', element: page(() => import('@/pages/admin/ProductsAdminPage'), 'ProductsAdminPage') },
          {
            path: 'categories',
            element: page(() => import('@/pages/admin/CategoriesAdminPage'), 'CategoriesAdminPage'),
          },
          {
            path: 'accessories',
            element: page(() => import('@/pages/admin/AccessoriesAdminPage'), 'AccessoriesAdminPage'),
          },
          { path: 'services', element: page(() => import('@/pages/admin/ServicesAdminPage'), 'ServicesAdminPage') },
          { path: 'projects', element: page(() => import('@/pages/admin/ProjectsAdminPage'), 'ProjectsAdminPage') },
          { path: 'quotes', element: page(() => import('@/pages/admin/QuotesAdminPage'), 'QuotesAdminPage') },
          { path: 'messages', element: page(() => import('@/pages/admin/MessagesAdminPage'), 'MessagesAdminPage') },
          { path: 'content', element: page(() => import('@/pages/admin/ContentAdminPage'), 'ContentAdminPage') },
          { path: 'settings', element: page(() => import('@/pages/admin/SettingsAdminPage'), 'SettingsAdminPage') },
          { path: '*', element: page(() => import('@/pages/NotFoundPage'), 'NotFoundPage') },
        ],
      },
    ],
  },
])
