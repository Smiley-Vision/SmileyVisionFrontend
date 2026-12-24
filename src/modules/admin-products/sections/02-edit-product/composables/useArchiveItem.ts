import { ref, shallowRef } from 'vue'

import type { ProductItem } from '@/modules/admin-products/interfaces/ProductItem'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import { archiveItemService } from '../services/archivingService'

/** Archives one item of a product, after confirming it (RF-PROD-014). */
export function useArchiveItem(onArchived: (item: ProductItem) => void) {
  const notify = useAppToast()

  const isOpen = ref(false)
  const isSubmitting = ref(false)
  /** Kept after closing, so the dialog doesn't go blank while it fades out. */
  const item = shallowRef<ProductItem | null>(null)

  function open(target: ProductItem) {
    item.value = target
    isOpen.value = true
  }

  async function confirm() {
    if (!item.value) return

    isSubmitting.value = true

    try {
      await archiveItemService(item.value.id)
      isOpen.value = false
      notify(
        'success',
        'Ítem archivado',
        `Se archivó 1 ítem (SKU ${item.value.SKU}). Puede recuperarlo en Archivados → Productos.`,
        6000,
      )
      onArchived(item.value)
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
