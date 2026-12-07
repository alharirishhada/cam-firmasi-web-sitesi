import { CatalogView } from '@/features/catalog/CatalogView'
import { ACCESSORY_FILTERS } from '@/services/catalogQuery'

export function AccessoriesPage() {
  return <CatalogView kind="accessory" filterKeys={ACCESSORY_FILTERS} />
}
