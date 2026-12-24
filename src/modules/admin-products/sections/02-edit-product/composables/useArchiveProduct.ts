import { ref } from 'vue'

import { itemsLabel } from '@/modules/admin-products/utils/countLabel'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import {
  type ProductArchivePreview,
  archiveProductService,
  getProductArchivePreviewService,
} from '../services/archivingService'

/** Archives a base product, after showing how many items go with it (RF-PROD-002). */
export function useArchiveProduct(productId: number, onArchived: () => void) {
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
      notify(
        'success',
        'Producto archivado',
        `${items_count ? `Se archivaron 1 producto base y ${itemsLabel(items_count)}` : 'Se archivó 1 producto base'}. Puede recuperarlo en Archivados → Productos.`,
        6000,
      )
      onArchived()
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
