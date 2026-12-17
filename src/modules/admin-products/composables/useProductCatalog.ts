import { ref } from 'vue'

import type { ProductCategory } from '@/modules/admin-products/interfaces/ProductCategory'
import type { Supplier } from '@/modules/admin-products/interfaces/Supplier'
import type { Variation } from '@/modules/admin-products/interfaces/Variation'
import {
  getCategoriesService,
  getSuppliersByCategoryService,
  getVariationsByCategoryService,
} from '@/modules/admin-products/services/productCatalogService'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'
import { getCategorySlug } from '@/modules/core/utils/productApiAdapters'

export type ProductCategorySlug = 'equipos' | 'armazones' | 'micas'

export function useProductCatalog() {
  const notify = useAppToast()

  const categories = ref<ProductCategory[]>([])
  const suppliers = ref<Supplier[]>([])
  const productVariations = ref<Variation[]>([])

  const isLoadingCategories = ref(true)
  const isLoadingSuppliers = ref(false)
  const isLoadingVariations = ref(false)
  const hasVariationsError = ref(false)
  const hasError = ref(false)

  async function loadCategories() {
    isLoadingCategories.value = true
    hasError.value = false

    try {
      const response = await getCategoriesService()
      categories.value = response.data
    } catch (error) {
      hasError.value = true
      notify(
        'error',
        'No se pudieron cargar las categorías',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isLoadingCategories.value = false
    }
  }

  function findCategoryBySlug(slug: ProductCategorySlug) {
    return categories.value.find((category) => getCategorySlug(category.name) === slug) ?? null
  }

  async function loadSuppliersForCategory(categoryId: number) {
    isLoadingSuppliers.value = true
    suppliers.value = []

    try {
      const response = await getSuppliersByCategoryService(categoryId)
      suppliers.value = response.data
    } finally {
      isLoadingSuppliers.value = false
    }
  }

  let latestVariationsRequest = 0

  /** Only the latest request counts, so a slow response can't show another category's variations. */
  async function loadProductVariations(categoryId: number) {
    latestVariationsRequest += 1
    const request = latestVariationsRequest

    isLoadingVariations.value = true
    hasVariationsError.value = false
    productVariations.value = []

    try {
      const response = await getVariationsByCategoryService(categoryId)
      if (request === latestVariationsRequest) productVariations.value = response.data
    } catch {
      if (request === latestVariationsRequest) hasVariationsError.value = true
    } finally {
      if (request === latestVariationsRequest) isLoadingVariations.value = false
    }
  }

  return {
    categories,
    suppliers,
    productVariations,
    isLoadingCategories,
    isLoadingSuppliers,
    isLoadingVariations,
    hasVariationsError,
    hasError,
    loadCategories,
    findCategoryBySlug,
    loadSuppliersForCategory,
    loadProductVariations,
  }
}
