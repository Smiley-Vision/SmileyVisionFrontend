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

import type { CategoryOption } from '../utils/categoryDots'
import type { CategorySupplier } from './useArchiveSupplier'
import type { AttributeValue } from './useArchiveValue'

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

  const catalogOf = (categoryId: number) =>
    catalogs.value.find((catalog) => catalog.category.id === categoryId)

  const attributesOf = (categoryId: number) => catalogOf(categoryId)?.attributes ?? []
  const categoryNameOf = (categoryId: number) => catalogOf(categoryId)?.category.name ?? ''

  /** The categories, in tab order, as the forms' selectors offer them. */
  const categoryOptions = computed<CategoryOption[]>(() =>
    catalogs.value.map(({ category, slug }) => ({ id: category.id, name: category.name, slug })),
  )

  /** Categories a supplier already belongs to. */
  const categoriesOfSupplier = (supplierId: number) =>
    categoryOptions.value.filter((option) =>
      catalogOf(option.id)?.suppliers.some((supplier) => supplier.id === supplierId),
    )

  /** Shows the category where something was just added, if it isn't the one in view. */
  function showCategory(categoryId: number) {
    const catalog = catalogOf(categoryId)
    if (catalog) activeSlug.value = catalog.slug
  }

  /** A freshly created attribute, at the end of its category's list (as the backend lists it). */
  function addAttribute(attribute: Variation) {
    catalogOf(attribute.category_id)?.attributes.push(attribute)
    showCategory(attribute.category_id)
  }

  /** The attribute again, after new values were added to it. */
  function replaceAttribute(attribute: Variation) {
    const attributes = catalogOf(attribute.category_id)?.attributes
    const index = attributes?.findIndex((candidate) => candidate.id === attribute.id) ?? -1
    if (attributes && index !== -1) attributes[index] = attribute
  }

  const findAttribute = ({ id, category_id }: Variation) =>
    attributesOf(category_id).find((candidate) => candidate.id === id)

  /** A value just archived. The attribute is changed in place, so its open details follow. */
  function removeValue({ attribute, option }: AttributeValue) {
    const current = findAttribute(attribute)
    if (!current) return

    current.variation_options = current.variation_options.filter(({ id }) => id !== option.id)
  }

  /** A value whose archiving was undone, back in its place (they are listed as created). */
  function restoreValue({ attribute, option }: AttributeValue) {
    const current = findAttribute(attribute)
    if (!current) return

    current.variation_options = [...current.variation_options, option].sort((a, b) => a.id - b.id)
  }

  /** Puts a supplier in the category's list, in alphabetical order. */
  function insertSupplier(categoryId: number, supplier: Supplier) {
    const catalog = catalogOf(categoryId)
    if (!catalog) return

    catalog.suppliers = [...catalog.suppliers, supplier].sort((a, b) =>
      a.name.localeCompare(b.name, 'es'),
    )
  }

  /** A supplier just added to the category. */
  function addSupplier(categoryId: number, supplier: Supplier) {
    insertSupplier(categoryId, supplier)
    showCategory(categoryId)
  }

  /** A supplier just archived in the category. */
  function removeSupplier({ category, supplier }: CategorySupplier) {
    const catalog = catalogOf(category.id)
    if (catalog) catalog.suppliers = catalog.suppliers.filter(({ id }) => id !== supplier.id)
  }

  /** A supplier whose archiving was undone. */
  function restoreSupplier({ category, supplier }: CategorySupplier) {
    insertSupplier(category.id, supplier)
  }

  return {
    catalogs,
    activeSlug,
    activeCatalog,
    isLoading,
    hasError,
    load,
    categoryOptions,
    attributesOf,
    categoryNameOf,
    categoriesOfSupplier,
    addAttribute,
    replaceAttribute,
    removeValue,
    restoreValue,
    addSupplier,
    removeSupplier,
    restoreSupplier,
  }
}
