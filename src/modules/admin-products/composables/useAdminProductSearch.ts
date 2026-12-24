import { onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useProductCatalog } from '@/modules/admin-products/composables/useProductCatalog'
import type { Product } from '@/modules/admin-products/interfaces/Product'
import { getProductsByCategoryService } from '@/modules/admin-products/services/productCatalogService'
import { getAllProductsService } from '@/modules/admin-products/services/productSearchService'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

interface PaginationState {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

const ALL_CATEGORIES = 0

/**
 * Search, category and page live in the URL (`?buscar=`, `?categoria=<id>`, `?pagina=`), so the
 * list is as it was left when coming back from a product.
 */
export function useAdminProductSearch() {
  const route = useRoute()
  const router = useRouter()
  const listPath = route.path
  const notify = useAppToast()
  const catalog = useProductCatalog()

  function readId(key: string) {
    const id = Number(route.query[key])
    return Number.isInteger(id) && id > 0 ? id : null
  }

  const query = ref(typeof route.query.buscar === 'string' ? route.query.buscar : '')
  const selectedCategoryId = ref(readId('categoria') ?? ALL_CATEGORIES)
  const products = ref<Product[]>([])
  const pagination = ref<PaginationState>({
    current_page: 1,
    last_page: 1,
    per_page: 12,
    total: 0,
  })
  const isLoading = ref(true)
  const hasError = ref(false)

  let debounceTimer: ReturnType<typeof setTimeout> | undefined

  function saveInUrl(page: number) {
    // A search may end once the user is in another view.
    if (router.currentRoute.value.path !== listPath) return

    void router.replace({
      query: {
        buscar: query.value.trim() || undefined,
        categoria: selectedCategoryId.value || undefined,
        pagina: page > 1 ? page : undefined,
      },
    })
  }

  async function search(page = 1) {
    saveInUrl(page)
    isLoading.value = true
    hasError.value = false

    try {
      const response =
        selectedCategoryId.value !== ALL_CATEGORIES
          ? await getProductsByCategoryService(selectedCategoryId.value, query.value, page)
          : await getAllProductsService(page, query.value)

      // The page may be gone, e.g. after archiving the only product it had.
      if (page > response.meta.last_page) return await search(response.meta.last_page)

      products.value = response.data
      pagination.value = response.meta
    } catch (error) {
      products.value = []
      hasError.value = true
      notify(
        'error',
        'No se pudo completar la búsqueda',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isLoading.value = false
    }
  }

  function setPage(page: number) {
    void search(page)
  }

  function onQueryChange() {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => search(1), 300)
  }

  function onCategoryChange() {
    void search(1)
  }

  onUnmounted(() => clearTimeout(debounceTimer))

  async function init() {
    const page = readId('pagina') ?? 1
    await catalog.loadCategories()
    await search(page)
  }

  return {
    query,
    selectedCategoryId,
    categories: catalog.categories,
    products,
    pagination,
    isLoading,
    hasError,
    onQueryChange,
    onCategoryChange,
    setPage,
    init,
  }
}
