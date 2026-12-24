import { computed, ref } from 'vue'

import { useProductItems } from '@/modules/admin-products/composables/useProductItems'
import type { ProductItem } from '@/modules/admin-products/interfaces/ProductItem'
import { getProductArchivePreviewService } from '@/modules/admin-products/services/archivingService'
import {
  updateItemImageService,
  updateItemPriceService,
} from '@/modules/admin-products/services/productItemService'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'
import { formatLensValue, parseLensSku } from '@/modules/core/utils/productApiAdapters'

const backendUrl = import.meta.env.VITE_BACKEND_BASE

/**
 * Edits the price and image of a product's items. For lenses the change applies to every item of
 * the selected series; for other products, to the selected item.
 */
export function useEditProductItems(productId: number) {
  const notify = useAppToast()
  const items = useProductItems(productId)
  const { product, isLensProduct, selectedLensSeries, selectedProductItem } = items

  const isLoading = ref(true)
  const isSubmitting = ref(false)
  const hasError = ref(false)
  const archivedCount = ref(0)

  const itemPrice = ref(0)
  const initialPrice = ref(0)
  const selectedImageFile = ref<File | null>(null)
  const selectedImagePreviewUrl = ref<string | null>(null)

  const isPriceModified = computed(() => itemPrice.value !== initialPrice.value)
  const isImageModified = computed(() => selectedImageFile.value !== null)
  const isFormModified = computed(() => isPriceModified.value || isImageModified.value)

  const currentImageSrc = computed(() => {
    if (selectedImagePreviewUrl.value) return selectedImagePreviewUrl.value

    const imagePath = isLensProduct.value
      ? selectedLensSeries.value?.image_url || product.value?.image_path || ''
      : (selectedProductItem.value?.image_path ?? product.value?.image_path ?? '')

    return imagePath ? `${backendUrl}/storage/${imagePath}` : ''
  })

  function clearSelectedImage() {
    if (selectedImagePreviewUrl.value) URL.revokeObjectURL(selectedImagePreviewUrl.value)

    selectedImageFile.value = null
    selectedImagePreviewUrl.value = null
  }

  function refreshFieldsFromSelection() {
    const price = Number(
      (isLensProduct.value ? selectedLensSeries.value?.price : selectedProductItem.value?.price) ??
        0,
    )

    itemPrice.value = price
    initialPrice.value = price
    clearSelectedImage()
  }

  function selectProductItem(itemId: number) {
    items.selectedProductItemId.value = itemId
    refreshFieldsFromSelection()
  }

  function selectLensSeries(seriesKey: string) {
    items.selectedLensSeriesKey.value = seriesKey
    refreshFieldsFromSelection()
  }

  /** What tells an item apart from the others of its product; empty when it is the only one. */
  function getItemDetail(item: ProductItem): string {
    if (!isLensProduct.value) {
      return items.isFrameProduct.value ? items.getItemSubtitle(item) : ''
    }

    const measures = parseLensSku(item.SKU)
    return measures
      ? `Esfera ${formatLensValue(measures.sphere)}, Cilindro ${formatLensValue(measures.cylinder)}`
      : item.SKU
  }

  /** Items of the selected series, to pick one: they are edited together but archived one by one. */
  const lensOptions = computed(() =>
    (selectedLensSeries.value?.items ?? [])
      .map((item) => ({ item, label: getItemDetail(item), measures: parseLensSku(item.SKU) }))
      .sort(
        (left, right) =>
          (left.measures?.sphere ?? 0) - (right.measures?.sphere ?? 0) ||
          (right.measures?.cylinder ?? 0) - (left.measures?.cylinder ?? 0),
      ),
  )

  /** Takes out an item that was just archived; what was being edited in its series stays. */
  function removeItem(itemId: number) {
    const seriesKey = items.selectedLensSeriesKey.value
    items.removeItem(itemId)
    archivedCount.value += 1

    const isSameSeries = isLensProduct.value && items.selectedLensSeriesKey.value === seriesKey
    if (!isSameSeries) refreshFieldsFromSelection()
  }

  /** Undoes `removeItem`. */
  function restoreItem(item: ProductItem) {
    const wasEmpty = !items.hasProductItems.value
    items.restoreItem(item)
    archivedCount.value = Math.max(0, archivedCount.value - 1)

    if (wasEmpty) refreshFieldsFromSelection()
  }

  /** Only informative, so the panel works without it. */
  async function loadArchivedCount() {
    try {
      archivedCount.value = (await getProductArchivePreviewService(productId)).archived_items_count
    } catch {
      archivedCount.value = 0
    }
  }

  function onImageSelected(file: File) {
    clearSelectedImage()
    selectedImageFile.value = file
    selectedImagePreviewUrl.value = URL.createObjectURL(file)
  }

  function getTargetItems(): ProductItem[] {
    if (isLensProduct.value) return selectedLensSeries.value?.items ?? []

    return selectedProductItem.value ? [selectedProductItem.value] : []
  }

  async function submitForm() {
    const targetItems = getTargetItems()

    if (targetItems.length === 0) {
      notify('warn', 'Datos incompletos', 'Selecciona una variante/serie.')
      return
    }

    isSubmitting.value = true

    try {
      if (isPriceModified.value) {
        for (const item of targetItems) {
          await updateItemPriceService(item.id, itemPrice.value)
          item.price = itemPrice.value
        }
      }

      if (isImageModified.value && selectedImageFile.value) {
        for (const item of targetItems) {
          const formData = new FormData()
          formData.append('image', selectedImageFile.value)

          const response = await updateItemImageService(item.id, formData)
          item.image_path = response.data.image_path
        }
      }

      initialPrice.value = itemPrice.value
      clearSelectedImage()

      notify(
        'success',
        'Ítem actualizado',
        isLensProduct.value
          ? 'La serie se actualizó correctamente.'
          : 'La variante se actualizó correctamente.',
      )
    } catch (error) {
      notify(
        'error',
        'No se pudo actualizar el ítem',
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
      await Promise.all([items.load(), loadArchivedCount()])
      refreshFieldsFromSelection()

      if (!items.hasProductItems.value) {
        notify('warn', 'Atención', 'Este producto no tiene variantes activas que editar.')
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
    productItems: items.productItems,
    hasProductItems: items.hasProductItems,
    isLensProduct,
    lensSeries: items.lensSeries,
    selectedLensSeries,
    selectedLensSeriesKey: items.selectedLensSeriesKey,
    selectedProductItem,
    selectedProductItemId: items.selectedProductItemId,
    getItemSubtitle: items.getItemSubtitle,
    getItemDetail,
    lensOptions,
    removeItem,
    restoreItem,
    archivedCount,
    itemPrice,
    isFormModified,
    currentImageSrc,
    selectProductItem,
    selectLensSeries,
    onImageSelected,
    submitForm,
    loadData,
  }
}
