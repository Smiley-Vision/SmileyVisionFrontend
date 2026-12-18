import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import type { ProductCategorySlug } from '@/modules/admin-products/composables/useProductCatalog'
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

export interface CategoryCatalog {
  slug: ProductCategorySlug
  category: ProductCategory
  attributes: Variation[]
  suppliers: Supplier[]
}

/** Tab order of the section. */
const CATEGORY_SLUGS: ProductCategorySlug[] = ['equipos', 'armazones', 'micas']

function isCategorySlug(value: unknown): value is ProductCategorySlug {
  return CATEGORY_SLUGS.includes(value as ProductCategorySlug)
}

/**
 * Attributes (variations) and suppliers of the three product categories, loaded together so
 * every tab can show its count. The active tab lives in `?categoria=` so a reload keeps it.
 */
export function useAttributesSuppliers() {
  const route = useRoute()
  const router = useRouter()
  const notify = useAppToast()

  const catalogs = ref<CategoryCatalog[]>([])
  const isLoading = ref(true)
  const hasError = ref(false)

  const activeSlug = computed<ProductCategorySlug>({
    get: () => (isCategorySlug(route.query.categoria) ? route.query.categoria : CATEGORY_SLUGS[0]),
    set: (slug) => router.replace({ query: { ...route.query, categoria: slug } }),
  })

  const activeCatalog = computed(
    () => catalogs.value.find((catalog) => catalog.slug === activeSlug.value) ?? null,
  )

  async function loadCatalog(slug: ProductCategorySlug, category: ProductCategory) {
    const [variations, suppliers] = await Promise.all([
      getVariationsByCategoryService(category.id),
      getSuppliersByCategoryService(category.id),
    ])

    return {
      slug,
      category,
      attributes: variations.data,
      suppliers: [...suppliers.data].sort((a, b) => a.name.localeCompare(b.name, 'es')),
    }
  }

  async function load() {
    isLoading.value = true
    hasError.value = false

    try {
      const { data: categories } = await getCategoriesService()

      catalogs.value = await Promise.all(
        CATEGORY_SLUGS.flatMap((slug) => {
          const category = categories.find((candidate) => getCategorySlug(candidate.name) === slug)
          return category ? [loadCatalog(slug, category)] : []
        }),
      )
    } catch (error) {
      hasError.value = true
      notify(
        'error',
        'No se pudieron cargar los atributos y proveedores',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isLoading.value = false
    }
  }

  onMounted(load)

  return { catalogs, activeSlug, activeCatalog, isLoading, hasError, load }
}
