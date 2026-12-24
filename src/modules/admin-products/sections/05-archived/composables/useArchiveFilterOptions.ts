import { onMounted, ref } from 'vue'

import type { ProductCategory } from '@/modules/admin-products/interfaces/ProductCategory'
import { getCategoriesService } from '@/modules/admin-products/services/productCatalogService'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import type { NamedEntity } from '../interfaces/Archive'
import { getArchiveFilterOptionsService } from '../services/archiveService'

/** What the selectors of the archived lists offer. */
export function useArchiveFilterOptions() {
  const notify = useAppToast()

  const categories = ref<ProductCategory[]>([])
  const suppliers = ref<NamedEntity[]>([])
  const products = ref<NamedEntity[]>([])

  onMounted(async () => {
    try {
      const [categoriesResponse, options] = await Promise.all([
        getCategoriesService(),
        getArchiveFilterOptionsService(),
      ])
      categories.value = categoriesResponse.data
      suppliers.value = options.suppliers
      products.value = options.products
    } catch (error) {
      notify(
        'error',
        'No se pudieron cargar las opciones de los filtros',
        firstProblemMessage(error as ApiProblemDetails),
      )
    }
  })

  return { categories, suppliers, products }
}
