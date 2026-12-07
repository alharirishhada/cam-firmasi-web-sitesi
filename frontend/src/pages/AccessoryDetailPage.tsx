import { useParams } from 'react-router-dom'
import { CatalogDetail } from '@/features/catalog/CatalogDetail'

export function AccessoryDetailPage() {
  const { slug = '' } = useParams()
  return <CatalogDetail kind="accessory" slug={slug} />
}
