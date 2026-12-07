import { useParams } from 'react-router-dom'
import { CatalogDetail } from '@/features/catalog/CatalogDetail'

export function ProductDetailPage() {
  const { slug = '' } = useParams()
  return <CatalogDetail kind="product" slug={slug} />
}
