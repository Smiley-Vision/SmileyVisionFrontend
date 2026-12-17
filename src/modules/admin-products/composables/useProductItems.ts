import { computed, reactive, ref } from 'vue'

import { useProductCatalog } from '@/modules/admin-products/composables/useProductCatalog'
import type { Product } from '@/modules/admin-products/interfaces/Product'
import type { ProductConfiguration } from '@/modules/admin-products/interfaces/ProductConfiguration'
import type { ProductItem } from '@/modules/admin-products/interfaces/ProductItem'
import {
  fetchAllProductItemsService,
  getProductConfigurationsService,
} from '@/modules/admin-products/services/productItemService'
import { getProductService } from '@/modules/admin-products/services/productService'
import { buildLensSeries, getCategorySlug } from '@/modules/core/utils/productApiAdapters'

const VARIATION_ORDER: Record<string, number> = { color: 1, material: 2 }

function normalizeVariationName(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

/**
 * Loads an existing product with all of its items and tracks which item (or, for lenses, which
 * series) is selected. Shared by every section that works on items that already exist.
 */
export function useProductItems(productId: number) {
  const catalog = useProductCatalog()

  const product = ref<Product | null>(null)
  const productItems = ref<ProductItem[]>([])
  const configurations = reactive<Record<number, ProductConfiguration[]>>({})

  const selectedProductItemId = ref<number | null>(null)
  const selectedLensSeriesKey = ref<string | null>(null)

  const categorySlug = computed(() => {
    const category = catalog.categories.value.find(
      (candidate) => candidate.id === product.value?.category_id,
    )

    return category ? getCategorySlug(category.name) : ''
  })

  const hasProductItems = computed(() => productItems.value.length > 0)
  const isLensProduct = computed(() => categorySlug.value === 'micas')

  const lensSeries = computed(() =>
    buildLensSeries(productItems.value, product.value?.image_path ?? ''),
  )
  const selectedLensSeries = computed(
    () => lensSeries.value.find((series) => series.key === selectedLensSeriesKey.value) ?? null,
  )
  const selectedProductItem = computed(
    () => productItems.value.find((item) => item.id === selectedProductItemId.value) ?? null,
  )

  function getItemSubtitle(item: ProductItem | null): string {
    if (!item) return ''

    if (categorySlug.value !== 'armazones') return 'Producto base'

    const sorted = [...(configurations[item.id] ?? [])].sort(
      (left, right) =>
        (VARIATION_ORDER[normalizeVariationName(left.variation)] ?? 99) -
        (VARIATION_ORDER[normalizeVariationName(right.variation)] ?? 99),
    )

    return sorted.length > 0
      ? sorted.map((entry) => `${entry.variation}: ${entry.value}`).join(' | ')
      : 'Variante sin atributos'
  }

  async function loadFrameConfigurations() {
    if (categorySlug.value !== 'armazones') return

    const results = await Promise.all(
      productItems.value.map((item) => getProductConfigurationsService(item.id)),
    )

    productItems.value.forEach((item, index) => {
      configurations[item.id] = results[index].data
    })
  }

  /** Throws on failure so each section can report the error with its own message. */
  async function load() {
    await catalog.loadCategories()

    const [productResponse, items] = await Promise.all([
      getProductService(productId),
      fetchAllProductItemsService(productId),
    ])

    product.value = productResponse.data
    productItems.value = items

    await loadFrameConfigurations()

    selectedProductItemId.value = productItems.value[0]?.id ?? null
    selectedLensSeriesKey.value = lensSeries.value[0]?.key ?? null
  }

  return {
    product,
    productItems,
    hasProductItems,
    isLensProduct,
    lensSeries,
    selectedLensSeries,
    selectedLensSeriesKey,
    selectedProductItem,
    selectedProductItemId,
    getItemSubtitle,
    load,
  }
}
