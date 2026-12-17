import { computed, reactive, ref } from 'vue'

import { useProductItems } from '@/modules/admin-products/composables/useProductItems'
import type { ProductItem } from '@/modules/admin-products/interfaces/ProductItem'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'
import {
  findLensItemBySphereCylinder,
  formatLensValue,
  getDistinctLensValues,
  parseLensSku,
} from '@/modules/core/utils/productApiAdapters'

import type { BranchOffice } from '../interfaces/BranchOffice'
import { getBranchOfficesService } from '../services/branchOfficeService'
import {
  getInventoryByOfficeService,
  updateInventoryBatchService,
} from '../services/inventoryService'

export type LensSelectionMode = 'series' | 'item'

function toLensOptions(values: number[]) {
  return values.map((value) => ({ label: formatLensValue(value), value }))
}

/**
 * Sets the stock of a product's items per branch office. For lenses the stock is set either for
 * the whole selected series or for a single item of it (picked by sphere and cylinder).
 */
export function useProductInventory(productId: number) {
  const notify = useAppToast()
  const items = useProductItems(productId)
  const {
    product,
    productItems,
    isLensProduct,
    lensSeries,
    selectedLensSeries,
    selectedProductItem,
  } = items

  const isLoading = ref(true)
  const isSubmitting = ref(false)
  const hasError = ref(false)

  const branchOffices = ref<BranchOffice[]>([])
  const selectedOfficeId = ref<number | null>(null)
  const inventoryByItemId = reactive<Record<number, number>>({})

  const lensSelectionMode = ref<LensSelectionMode>('series')
  const selectedLensItemId = ref<number | null>(null)

  const productStock = ref(0)
  const initialStock = ref(0)

  const isLensItemMode = computed(() => isLensProduct.value && lensSelectionMode.value === 'item')

  const selectedLensItem = computed(
    () =>
      selectedLensSeries.value?.items.find((item) => item.id === selectedLensItemId.value) ?? null,
  )
  const selectedLensItemValues = computed(() => parseLensSku(selectedLensItem.value?.SKU))

  const lensValues = computed(() => getDistinctLensValues(selectedLensSeries.value?.items ?? []))
  const lensSphereOptions = computed(() => toLensOptions(lensValues.value.spheres))
  const lensCylinderOptions = computed(() => toLensOptions(lensValues.value.cylinders))

  const selectedOfficeName = computed(
    () => branchOffices.value.find((office) => office.id === selectedOfficeId.value)?.name ?? '',
  )

  const totalStock = computed(() =>
    isLensProduct.value
      ? lensSeries.value.reduce((total, series) => total + series.totalStock, 0)
      : productItems.value.reduce((total, item) => total + item.stock, 0),
  )

  const selectedItemTotalStock = computed(() => {
    if (isLensItemMode.value) return selectedLensItem.value?.stock ?? 0
    if (isLensProduct.value) return selectedLensSeries.value?.totalStock ?? 0

    return selectedProductItem.value?.stock ?? 0
  })

  const stockScopeLabel = computed(() => {
    if (isLensItemMode.value) return 'Stock de este ítem'
    if (isLensProduct.value) return 'Stock total de la serie'

    return 'Stock total de la variante'
  })

  const isStockModified = computed(() => productStock.value !== initialStock.value)
  const stockDelta = computed(() => productStock.value - initialStock.value)

  const selectedItemImageSrc = computed(() =>
    isLensProduct.value
      ? selectedLensSeries.value?.image_url || product.value?.image_path || ''
      : (selectedProductItem.value?.image_path ?? product.value?.image_path ?? ''),
  )

  /** The items whose stock a submit will overwrite. */
  const targetItems = computed<ProductItem[]>(() => {
    if (isLensItemMode.value) return selectedLensItem.value ? [selectedLensItem.value] : []
    if (isLensProduct.value) return selectedLensSeries.value?.items ?? []

    return selectedProductItem.value ? [selectedProductItem.value] : []
  })

  function refreshStockFromSelection() {
    const itemId = isLensItemMode.value
      ? selectedLensItemId.value
      : isLensProduct.value
        ? selectedLensSeries.value?.representativeItem?.id
        : selectedProductItem.value?.id
    const currentStock = itemId != null ? (inventoryByItemId[itemId] ?? 0) : 0

    productStock.value = currentStock
    initialStock.value = currentStock
  }

  async function selectOffice(officeId: number) {
    selectedOfficeId.value = officeId

    try {
      const response = await getInventoryByOfficeService(officeId)

      Object.keys(inventoryByItemId).forEach((key) => delete inventoryByItemId[Number(key)])
      response.data.forEach((entry) => {
        inventoryByItemId[entry.item_id] = entry.stock
      })
    } catch (error) {
      notify(
        'error',
        'No se pudo obtener el inventario',
        firstProblemMessage(error as ApiProblemDetails),
      )
    }

    refreshStockFromSelection()
  }

  function selectProductItem(itemId: number) {
    items.selectedProductItemId.value = itemId
    refreshStockFromSelection()
  }

  function selectLensSeries(seriesKey: string) {
    items.selectedLensSeriesKey.value = seriesKey
    selectedLensItemId.value = selectedLensSeries.value?.representativeItem?.id ?? null
    refreshStockFromSelection()
  }

  function setLensSelectionMode(mode: LensSelectionMode) {
    lensSelectionMode.value = mode

    if (mode === 'item' && selectedLensItemId.value == null) {
      selectedLensItemId.value = selectedLensSeries.value?.representativeItem?.id ?? null
    }

    refreshStockFromSelection()
  }

  function selectLensItemBySphereCylinder(sphere: number, cylinder: number) {
    const item = findLensItemBySphereCylinder(
      selectedLensSeries.value?.items ?? [],
      sphere,
      cylinder,
    )
    if (!item) return

    selectedLensItemId.value = item.id
    refreshStockFromSelection()
  }

  async function submitForm() {
    const officeId = selectedOfficeId.value
    const target = targetItems.value

    if (officeId === null || target.length === 0) {
      notify('warn', 'Datos incompletos', 'Selecciona una variante/serie y una sucursal.')
      return
    }

    isSubmitting.value = true

    const newStock = productStock.value
    const delta = stockDelta.value

    try {
      await updateInventoryBatchService(
        target.map((item) => item.id),
        officeId,
        newStock,
      )

      for (const item of target) {
        inventoryByItemId[item.id] = newStock
        item.stock += delta
      }

      initialStock.value = newStock

      notify(
        'success',
        'Disponibilidad actualizada',
        isLensProduct.value
          ? 'El stock de la serie se actualizó correctamente.'
          : 'El stock de la variante se actualizó correctamente.',
      )
    } catch (error) {
      notify(
        'error',
        'No se pudo actualizar el inventario',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isSubmitting.value = false
    }
  }

  async function loadData() {
    isLoading.value = true
    hasError.value = false

    try {
      const [, officesResponse] = await Promise.all([items.load(), getBranchOfficesService()])

      branchOffices.value = officesResponse.data
      selectedLensItemId.value = lensSeries.value[0]?.representativeItem?.id ?? null

      const defaultOfficeId = branchOffices.value[0]?.id

      if (defaultOfficeId != null) {
        await selectOffice(defaultOfficeId)
      }

      if (!items.hasProductItems.value) {
        notify(
          'warn',
          'Atención',
          'Este producto no tiene variantes/SKU asociados. No se puede editar inventario.',
        )
      }
    } catch (error) {
      hasError.value = true
      notify(
        'error',
        'No se pudo obtener información del producto',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isLoading.value = false
    }
  }

  return {
    isLoading,
    isSubmitting,
    hasError,
    product,
    productItems,
    hasProductItems: items.hasProductItems,
    isLensProduct,
    lensSeries,
    selectedLensSeries,
    selectedLensSeriesKey: items.selectedLensSeriesKey,
    selectedProductItem,
    selectedProductItemId: items.selectedProductItemId,
    getItemSubtitle: items.getItemSubtitle,
    lensSelectionMode,
    selectedLensItem,
    selectedLensItemValues,
    lensSphereOptions,
    lensCylinderOptions,
    branchOffices,
    selectedOfficeId,
    selectedOfficeName,
    totalStock,
    selectedItemTotalStock,
    stockScopeLabel,
    productStock,
    initialStock,
    isStockModified,
    stockDelta,
    selectedItemImageSrc,
    selectOffice,
    selectProductItem,
    selectLensSeries,
    setLensSelectionMode,
    selectLensItemBySphereCylinder,
    submitForm,
    loadData,
  }
}
