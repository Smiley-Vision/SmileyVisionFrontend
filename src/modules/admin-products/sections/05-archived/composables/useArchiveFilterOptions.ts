import { computed, onMounted, ref } from 'vue'

import type { ProductCategory } from '@/modules/admin-products/interfaces/ProductCategory'
import { getCategoriesService } from '@/modules/admin-products/services/productCatalogService'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import type { ArchiveFilterOptions, NamedEntity } from '../interfaces/Archive'
import { getArchiveFilterOptionsService } from '../services/archiveService'

/** What the selectors of the archived lists offer. */
export function useArchiveFilterOptions() {
  const notify = useAppToast()

  const categories = ref<ProductCategory[]>([])
  const suppliers = ref<NamedEntity[]>([])
  const products = ref<NamedEntity[]>([])
  const variations = ref<ArchiveFilterOptions['variations']>([])

  async function load() {
    try {
      const [categoriesResponse, options] = await Promise.all([
        getCategoriesService(),
        getArchiveFilterOptionsService(),
      ])
      categories.value = categoriesResponse.data
      suppliers.value = options.suppliers
      products.value = options.products
      variations.value = options.variations
    } catch (error) {
      notify(
        'error',
        'No se pudieron cargar las opciones de los filtros',
        firstProblemMessage(error as ApiProblemDetails),
      )
    }
  }

  onMounted(load)

  /** Attributes named with their category: two categories may share a name, e.g. "Color". */
  const attributes = computed<NamedEntity[]>(() =>
    variations.value.map(({ id, name, category_id }) => {
      const category = categories.value.find((candidate) => candidate.id === category_id)
      return { id, name: category ? `${name} · ${category.name}` : name }
    }),
  )

  return { categories, suppliers, products, attributes, load }
}
