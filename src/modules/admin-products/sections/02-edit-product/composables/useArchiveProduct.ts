import { ref } from 'vue'

import {
  type ProductArchivePreview,
  archiveProductService,
  getProductArchivePreviewService,
} from '@/modules/admin-products/services/archivingService'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

/**
 * Archives a base product, after showing how many items go with it (RF-PROD-002). `onArchived`
 * gets how many of them were archived.
 */
export function useArchiveProduct(productId: number, onArchived: (itemsCount: number) => void) {
  const notify = useAppToast()

  const isOpen = ref(false)
  const isSubmitting = ref(false)
  /** Null while loading. */
  const preview = ref<ProductArchivePreview | null>(null)

  async function open() {
    preview.value = null
    isOpen.value = true

    try {
      preview.value = await getProductArchivePreviewService(productId)
    } catch (error) {
      isOpen.value = false
      notify(
        'error',
        'No se pudo preparar el archivado',
        firstProblemMessage(error as ApiProblemDetails),
      )
    }
  }

  async function confirm() {
    isSubmitting.value = true

    try {
      const { items_count } = await archiveProductService(productId)
      isOpen.value = false
      onArchived(items_count)
    } catch (error) {
      notify(
        'error',
        'No se pudo archivar el producto',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isSubmitting.value = false
    }
  }

  return { isOpen, isSubmitting, preview, open, confirm }
}
