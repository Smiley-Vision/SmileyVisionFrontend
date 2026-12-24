import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import type { Product } from '@/modules/catalog/interfaces/Product'
import type { ProductCategory } from '@/modules/catalog/interfaces/ProductCategory'
import type { ProductConfiguration } from '@/modules/catalog/interfaces/ProductConfiguration'
import type { ProductItem } from '@/modules/catalog/interfaces/ProductItem'
import {
  getCategories,
  getProductById,
  getProductConfigurationsByItem,
  getProductItemsByProductId,
} from '@/modules/catalog/services/catalogService'
import {
  buildLensSeries,
  findClosestLensItem,
  formatLensValue,
  getDistinctLensValues,
  parseLensSku,
} from '@/modules/catalog/utils/lensSeries'
import {
  type ProductVariantData,
  buildProductVariantData,
  isOptionAvailable as checkOptionAvailable,
  findDefaultItem,
  findItemWithOption,
} from '@/modules/catalog/utils/productVariants'
import { slugify } from '@/modules/catalog/utils/slug'
import { useAppToast } from '@/modules/core/composables/useAppToast'
import { useAuthStore } from '@/modules/core/stores/auth'
import { useCartStore } from '@/modules/user/stores/cart'

const LENS_CATEGORY_SLUG = 'micas'
// Chosen in the series box instead of as attributes.
const LENS_MEASURES = ['esfera', 'cilindro']

function isNotLensMeasure(configuration: ProductConfiguration): boolean {
  return !LENS_MEASURES.includes(slugify(configuration.variation))
}

/**
 * The items whose attributes have to be known. Besides the measures, every item of a lens product
 * shares its attributes, so one is enough (there can be hundreds).
 */
function getItemsWithAttributes(items: ProductItem[], isLens: boolean): ProductItem[] {
  return isLens ? items.slice(0, 1) : items
}

export function useProductDetail(productId: number) {
  const router = useRouter()
  const notify = useAppToast()
  const auth = useAuthStore()
  const cart = useCartStore()

  const isLoading = ref(true)
  const hasError = ref(false)
  const isAddingToCart = ref(false)

  const product = ref<Product | null>(null)
  const categories = ref<ProductCategory[]>([])
  const productItems = ref<ProductItem[]>([])
  const configurationsByItemId = ref<Map<number, ProductConfiguration[]>>(new Map())

  const selectedLensSeriesQuantities = reactive<Record<string, number>>({})
  const selectedLensItemsBySeries = reactive<Record<string, number>>({})
  const activeLensSeriesKey = ref<string | null>(null)
  const selectedVariantItemId = ref<number | null>(null)

  const currentCategory = computed<ProductCategory | null>(() => {
    if (!product.value) return null
    return categories.value.find((category) => category.id === product.value?.category_id) ?? null
  })
  const categorySlug = computed(() =>
    currentCategory.value ? slugify(currentCategory.value.name) : null,
  )
  const isLensProduct = computed(() => categorySlug.value === LENS_CATEGORY_SLUG)

  const lensSeries = computed(() =>
    isLensProduct.value ? buildLensSeries(productItems.value, product.value?.image_path) : [],
  )
  const hasLensSeries = computed(() => lensSeries.value.length > 0)

  const variantData = computed<ProductVariantData>(() =>
    buildProductVariantData(
      getItemsWithAttributes(productItems.value, isLensProduct.value),
      configurationsByItemId.value,
    ),
  )
  const hasVariants = computed(() => variantData.value.variations.length > 0)

  // The selection is an item, and its options derive from it, so it can never be a combination
  // that doesn't exist.
  const selectedEntry = computed(
    () =>
      variantData.value.items.find(({ item }) => item.id === selectedVariantItemId.value) ??
      findDefaultItem(variantData.value),
  )
  const selectedOptions = computed(() => selectedEntry.value?.configByVariation ?? {})

  // Lenses are chosen per series instead, see `getSelectedLensItem`.
  const selectedItem = computed<ProductItem | null>(() =>
    isLensProduct.value ? null : (selectedEntry.value?.item ?? null),
  )

  const displayImage = computed(() => {
    if (hasVariants.value && selectedItem.value?.image_path) return selectedItem.value.image_path
    return product.value?.image_path ?? ''
  })

  const displayPrice = computed(() =>
    selectedItem.value ? Number(selectedItem.value.price ?? 0) : null,
  )

  // A lens product has one selection per series, so its SKU is the one of the last series used.
  const activeLensSeries = computed(
    () =>
      lensSeries.value.find((series) => series.key === activeLensSeriesKey.value) ??
      lensSeries.value[0] ??
      null,
  )
  const displaySku = computed(() => {
    if (!activeLensSeries.value) return selectedItem.value?.SKU ?? null
    return getSelectedLensItem(activeLensSeries.value)?.SKU ?? null
  })
  const displaySkuSeriesLabel = computed(() =>
    lensSeries.value.length > 1 ? (activeLensSeries.value?.label ?? null) : null,
  )

  function getSelectedLensItem(series: (typeof lensSeries.value)[number]): ProductItem | null {
    const selectedItemId = selectedLensItemsBySeries[series.key]
    return series.items.find((item) => item.id === selectedItemId) ?? series.representativeItem
  }

  function getLensSphereOptions(series: (typeof lensSeries.value)[number]) {
    return getDistinctLensValues(series.items).spheres.map((value) => ({
      label: formatLensValue(value),
      value,
    }))
  }

  function getLensCylinderOptions(series: (typeof lensSeries.value)[number]) {
    return getDistinctLensValues(series.items).cylinders.map((value) => ({
      label: formatLensValue(value),
      value,
    }))
  }

  function getSelectedLensSphere(series: (typeof lensSeries.value)[number]): number | null {
    return parseLensSku(getSelectedLensItem(series)?.SKU)?.sphere ?? null
  }

  function getSelectedLensCylinder(series: (typeof lensSeries.value)[number]): number | null {
    return parseLensSku(getSelectedLensItem(series)?.SKU)?.cylinder ?? null
  }

  function selectLensItem(seriesKey: string, sphere: number, cylinder: number) {
    const series = lensSeries.value.find((entry) => entry.key === seriesKey)
    if (!series) return

    // Not every combination exists (some may be archived): what was just picked prevails.
    const isSphereChange = sphere !== getSelectedLensSphere(series)
    const item = findClosestLensItem(
      series.items,
      { sphere, cylinder },
      isSphereChange ? 'sphere' : 'cylinder',
    )
    if (!item) return

    selectedLensItemsBySeries[seriesKey] = item.id
    activeLensSeriesKey.value = seriesKey

    const stock = Number(item.stock ?? 0)
    if (Number(selectedLensSeriesQuantities[seriesKey] ?? 0) > stock) {
      setLensSeriesQuantity(seriesKey, stock)
    }
  }

  function initializeLensSelectors() {
    for (const series of lensSeries.value) {
      const selectedItemId = selectedLensItemsBySeries[series.key]
      const stillValid = series.items.some((item) => item.id === selectedItemId)

      if (!stillValid && series.representativeItem) {
        selectedLensItemsBySeries[series.key] = series.representativeItem.id
      }
    }
  }

  const selectedLensSeriesCartItems = computed(() => {
    if (!isLensProduct.value) return []

    return lensSeries.value
      .map((series) => {
        const quantity = Math.max(0, Number(selectedLensSeriesQuantities[series.key] ?? 0))
        const item = getSelectedLensItem(series)
        if (quantity <= 0 || !item?.id) return null
        return { series, item, quantity }
      })
      .filter(
        (
          entry,
        ): entry is {
          series: (typeof lensSeries.value)[number]
          item: ProductItem
          quantity: number
        } => entry !== null,
      )
  })

  const selectedLensSeriesTotalQuantity = computed(() =>
    selectedLensSeriesCartItems.value.reduce((total, entry) => total + entry.quantity, 0),
  )
  const selectedLensSeriesTotalPrice = computed(() =>
    selectedLensSeriesCartItems.value.reduce(
      (total, entry) => total + entry.series.price * entry.quantity,
      0,
    ),
  )

  const purchaseAvailability = computed(() => {
    if (product.value?.is_archived) {
      return {
        isAvailable: false,
        stock: 0,
        label: 'No disponible',
        detail: 'Este producto ya no está a la venta.',
      }
    }

    if (isLensProduct.value) {
      const selectedSeries = selectedLensSeriesCartItems.value
      const stock = selectedSeries.reduce(
        (total, entry) => total + Number(entry.item.stock ?? 0),
        0,
      )

      if (!hasLensSeries.value) {
        return {
          isAvailable: false,
          stock: 0,
          label: 'No disponible',
          detail: 'Esta mica no tiene series disponibles.',
        }
      }
      if (selectedSeries.length === 0) {
        return {
          isAvailable: false,
          stock: 0,
          label: 'Selecciona una mica',
          detail: 'Elige la cantidad de al menos una mica para comprar.',
        }
      }

      const unavailableSeries = selectedSeries.filter((entry) => Number(entry.item.stock ?? 0) <= 0)
      if (unavailableSeries.length > 0) {
        return {
          isAvailable: false,
          stock,
          label: 'No disponible',
          detail: `${unavailableSeries.length} micas seleccionadas no tienen inventario.`,
        }
      }

      return {
        isAvailable: true,
        stock,
        label: 'Disponible',
        detail: `${selectedLensSeriesTotalQuantity.value} micas seleccionadas.`,
      }
    }

    const stock = Number(selectedItem.value?.stock ?? 0)

    return {
      isAvailable: stock > 0,
      stock,
      label: stock > 0 ? 'Disponible' : 'No disponible',
      detail:
        stock > 0 ? `${stock} unidades en inventario.` : 'Sin unidades disponibles en inventario.',
    }
  })

  const isAddToCartDisabled = computed(() => {
    if (isLensProduct.value) {
      return (
        selectedLensSeriesCartItems.value.length === 0 || !purchaseAvailability.value.isAvailable
      )
    }
    return !selectedItem.value?.id || !purchaseAvailability.value.isAvailable
  })

  function selectOption(variationName: string, optionValue: string) {
    const entry = findItemWithOption(
      variantData.value,
      selectedOptions.value,
      variationName,
      optionValue,
    )

    if (entry) selectedVariantItemId.value = entry.item.id
  }

  function isOptionAvailable(variationName: string, optionValue: string): boolean {
    return checkOptionAvailable(
      variantData.value,
      selectedOptions.value,
      variationName,
      optionValue,
    )
  }

  function setLensSeriesQuantity(seriesKey: string, quantity: number) {
    selectedLensSeriesQuantities[seriesKey] = Math.max(0, Number(quantity) || 0)
    activeLensSeriesKey.value = seriesKey
  }

  function increaseLensSeriesQuantity(seriesKey: string) {
    setLensSeriesQuantity(seriesKey, Number(selectedLensSeriesQuantities[seriesKey] ?? 0) + 1)
  }

  function decreaseLensSeriesQuantity(seriesKey: string) {
    setLensSeriesQuantity(seriesKey, Number(selectedLensSeriesQuantities[seriesKey] ?? 0) - 1)
  }

  watch(lensSeries, () => initializeLensSelectors(), { immediate: true })

  async function load() {
    isLoading.value = true
    hasError.value = false

    try {
      const [productResult, categoriesResult, itemsResult] = await Promise.all([
        getProductById(productId),
        getCategories(),
        getProductItemsByProductId(productId),
      ])

      product.value = productResult
      categories.value = categoriesResult
      productItems.value = itemsResult

      const category = categoriesResult.find((entry) => entry.id === productResult.category_id)
      const isLens = category ? slugify(category.name) === LENS_CATEGORY_SLUG : false

      const entries = await Promise.all(
        getItemsWithAttributes(itemsResult, isLens).map(
          async (item): Promise<[number, ProductConfiguration[]]> => {
            const configurations = await getProductConfigurationsByItem(item.id).catch(() => [])

            return [item.id, isLens ? configurations.filter(isNotLensMeasure) : configurations]
          },
        ),
      )
      configurationsByItemId.value = new Map(entries)
    } catch {
      hasError.value = true
      notify('error', 'Error', 'No se pudo obtener el producto')
    } finally {
      isLoading.value = false
    }
  }

  async function addToCart() {
    if (!auth.isAuthenticated || !cart.canUseCart) {
      notify(
        'warn',
        'Inicia sesión',
        auth.isAdmin
          ? 'El carrito solo esta disponible para usuarios compradores.'
          : 'Debes iniciar sesión para agregar productos al carrito.',
      )
      if (!auth.isAuthenticated) router.push({ name: 'login' })
      return
    }

    if (!purchaseAvailability.value.isAvailable) {
      notify(
        'warn',
        'No disponible',
        'Este producto no tiene disponibilidad suficiente para comprar.',
        4500,
      )
      return
    }

    if (!product.value) return

    try {
      isAddingToCart.value = true

      if (isLensProduct.value) {
        for (const entry of selectedLensSeriesCartItems.value) {
          const item = entry.item

          await cart.addProduct(
            {
              id: product.value.id,
              category_id: product.value.category_id,
              product_item_id: item.id,
              code: item.SKU,
              SKU: item.SKU,
              name: `${product.value.name} - ${entry.series.label}`,
              description: product.value.description,
              price: entry.series.price,
              image_path: entry.series.image_path || product.value.image_path,
              stock: item.stock,
            },
            entry.quantity,
          )
        }

        notify(
          'success',
          'Agregado',
          `${selectedLensSeriesTotalQuantity.value} series agregadas al carrito.`,
          3000,
        )
        return
      }

      const item = selectedItem.value
      if (!item?.id) {
        notify(
          'error',
          'No disponible',
          'Este producto no tiene ítem de inventario asociado para carrito.',
          4500,
        )
        return
      }

      await cart.addProduct(
        {
          id: product.value.id,
          category_id: product.value.category_id,
          product_item_id: item.id,
          code: item.SKU,
          SKU: item.SKU,
          name: product.value.name,
          description: product.value.description,
          price: item.price,
          image_path: displayImage.value,
          stock: item.stock,
          variation_options: Object.entries(selectedOptions.value).map(
            ([variation_name, option_value]) => ({
              variation_id: null,
              variation_name,
              option_id: null,
              option_value,
            }),
          ),
        },
        1,
      )

      notify('success', 'Agregado', 'Producto agregado al carrito.', 3000)
    } catch (error) {
      notify(
        'error',
        'Error',
        error instanceof Error ? error.message : 'No se pudo agregar el producto al carrito.',
        4500,
      )
    } finally {
      isAddingToCart.value = false
    }
  }

  function editProduct() {
    router.push({
      name: 'admin-products-modify-form',
      params: { id: String(product.value?.id ?? productId) },
    })
  }

  onMounted(async () => {
    if (cart.canUseCart) {
      await cart.initializeForSession().catch(() => {})
    }
    await load()
  })

  return {
    isLoading,
    hasError,
    isAddingToCart,
    product,
    currentCategory,
    categorySlug,
    isLensProduct,
    productItems,
    lensSeries,
    hasLensSeries,
    selectedLensSeriesQuantities,
    selectedLensSeriesTotalQuantity,
    selectedLensSeriesTotalPrice,
    variantData,
    hasVariants,
    selectedOptions,
    selectedItem,
    displayImage,
    displayPrice,
    displaySku,
    displaySkuSeriesLabel,
    purchaseAvailability,
    isAddToCartDisabled,
    selectOption,
    isOptionAvailable,
    increaseLensSeriesQuantity,
    decreaseLensSeriesQuantity,
    setLensSeriesQuantity,
    getSelectedLensItem,
    getLensSphereOptions,
    getLensCylinderOptions,
    getSelectedLensSphere,
    getSelectedLensCylinder,
    selectLensItem,
    addToCart,
    editProduct,
    auth,
    cart,
  }
}
