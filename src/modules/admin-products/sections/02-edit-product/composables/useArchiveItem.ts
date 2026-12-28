import { ref, shallowRef } from 'vue'

import { useArchivedToast } from '@/modules/admin-products/composables/useArchivedToast'
import type { ProductItem } from '@/modules/admin-products/interfaces/ProductItem'
import {
  archiveItemService,
  recoverItemService,
} from '@/modules/admin-products/services/archivingService'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

/** Archives one item of a product, after confirming it (RF-PROD-014). */
export function useArchiveItem(
  onArchived: (item: ProductItem) => void,
  onUndone: (item: ProductItem) => void,
) {
  const notify = useAppToast()
  const notifyArchived = useArchivedToast()

  const isOpen = ref(false)
  const isSubmitting = ref(false)
  /** Kept after closing, so the dialog doesn't go blank while it fades out. */
  const item = shallowRef<ProductItem | null>(null)

  function open(target: ProductItem) {
    item.value = target
    isOpen.value = true
  }

  async function confirm() {
    const target = item.value
    if (!target) return

    isSubmitting.value = true

    try {
      await archiveItemService(target.id)
      isOpen.value = false
      onArchived(target)
      notifyArchived({
        summary: 'Ítem archivado',
        message: `Se archivó 1 ítem (SKU ${target.SKU}).`,
        to: {
          name: 'admin-products-archived-products',
          query: { pestana: 'items', buscar: target.SKU },
        },
        undo: () => recoverItemService(target.id),
        onUndone: () => onUndone(target),
      })
    } catch (error) {
      notify(
        'error',
        'No se pudo archivar el ítem',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isSubmitting.value = false
    }
  }

  return { isOpen, isSubmitting, item, open, confirm }
}
