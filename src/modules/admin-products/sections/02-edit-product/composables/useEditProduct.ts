import { ref } from 'vue'

import type { Product } from '@/modules/admin-products/interfaces/Product'
import {
  getProductService,
  updateProductService,
} from '@/modules/admin-products/services/productService'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import type { UpdateProductFormValues } from '../schemas/updateProductSchema'

/** Loads and updates a product's base data (name and description). */
export function useEditProduct(productId: number) {
  const notify = useAppToast()

  const product = ref<Product | null>(null)
  const isLoading = ref(true)
  const isSubmitting = ref(false)
  const hasError = ref(false)
  /** Changes when the product is archived or recovered: its items did too. */
  const revision = ref(0)

  async function loadProduct() {
    isLoading.value = true
    hasError.value = false

    try {
      const response = await getProductService(productId)
      product.value = response.data
    } catch (error) {
      hasError.value = true
      notify(
        'error',
        'No se pudo obtener el producto',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isLoading.value = false
    }
  }

  async function submitUpdate(values: UpdateProductFormValues) {
    isSubmitting.value = true

    try {
      const response = await updateProductService(productId, values)
      product.value = response.product
      notify('success', 'Éxito', 'Producto actualizado correctamente')
    } catch (error) {
      notify(
        'error',
        'No se pudo actualizar el producto',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isSubmitting.value = false
    }
  }

  function setArchived(isArchived: boolean) {
    if (!product.value) return
    product.value = { ...product.value, is_archived: isArchived }
    revision.value += 1
  }

  return {
    product,
    isLoading,
    isSubmitting,
    hasError,
    revision,
    loadProduct,
    submitUpdate,
    setArchived,
  }
}
