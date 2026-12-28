import { ref } from 'vue'

import { useArchivedToast } from '@/modules/admin-products/composables/useArchivedToast'
import type { Product } from '@/modules/admin-products/interfaces/Product'
import {
  type ItemsArchivePreview,
  archiveProductService,
  getProductArchivePreviewService,
  recoverProductService,
} from '@/modules/admin-products/services/archivingService'
import { itemsLabel } from '@/modules/admin-products/utils/countLabel'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

/** Archives a base product, after showing how many items go with it (RF-PROD-002). */
export function useArchiveProduct(
  getProduct: () => Product,
  onArchived: () => void,
  onUndone: () => void,
) {
  const notify = useAppToast()
  const notifyArchived = useArchivedToast()

  const isOpen = ref(false)
  const isSubmitting = ref(false)
  /** Null while loading. */
  const preview = ref<ItemsArchivePreview | null>(null)

  async function open() {
    preview.value = null
    isOpen.value = true

    try {
      preview.value = await getProductArchivePreviewService(getProduct().id)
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
    const { id, name } = getProduct()
    isSubmitting.value = true

    try {
      const { items_count } = await archiveProductService(id)
      isOpen.value = false
      onArchived()
      notifyArchived({
        summary: 'Producto archivado',
        message: items_count
          ? `Se archivaron ${name} y ${itemsLabel(items_count)}.`
          : `Se archivó ${name}.`,
        to: { name: 'admin-products-archived-products', query: { buscar: name } },
        undo: () => recoverProductService(id),
        onUndone,
      })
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
