import { CatalogView } from '@/features/catalog/CatalogView'
import { PRODUCT_FILTERS } from '@/services/catalogQuery'

export function ProductsPage() {
  return <CatalogView kind="product" filterKeys={PRODUCT_FILTERS} />
}
