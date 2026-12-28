import { ref, shallowRef } from 'vue'

import { useArchivedToast } from '@/modules/admin-products/composables/useArchivedToast'
import type { Variation, VariationOption } from '@/modules/admin-products/interfaces/Variation'
import {
  type ItemsArchivePreview,
  archiveValueService,
  getValueArchivePreviewService,
  recoverValueService,
} from '@/modules/admin-products/services/archivingService'
import { itemsLabel } from '@/modules/admin-products/utils/countLabel'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

export interface AttributeValue {
  attribute: Variation
  option: VariationOption
}

/** Archives a value of an attribute, after showing how many items go with it (RF-ATR-007). */
export function useArchiveValue(
  onArchived: (value: AttributeValue) => void,
  onUndone: (value: AttributeValue) => void,
) {
  const notify = useAppToast()
  const notifyArchived = useArchivedToast()

  const isOpen = ref(false)
  const isSubmitting = ref(false)
  /** Kept after closing, so the dialog doesn't go blank while it fades out. */
  const target = shallowRef<AttributeValue | null>(null)
  /** Null while loading. */
  const preview = ref<ItemsArchivePreview | null>(null)

  async function open(value: AttributeValue) {
    target.value = value
    preview.value = null
    isOpen.value = true

    try {
      const response = await getValueArchivePreviewService(value.option.id)
      if (target.value === value) preview.value = response
    } catch (error) {
      if (target.value !== value) return

      isOpen.value = false
      notify(
        'error',
        'No se pudo preparar el archivado',
        firstProblemMessage(error as ApiProblemDetails),
      )
    }
  }

  async function confirm() {
    const value = target.value
    if (!value) return

    const { attribute, option } = value
    const name = `${attribute.name}: ${option.value}`
    isSubmitting.value = true

    try {
      const { items_count } = await archiveValueService(option.id)
      isOpen.value = false
      onArchived(value)
      notifyArchived({
        summary: 'Valor archivado',
        message: items_count
          ? `Se archivaron ${name} y ${itemsLabel(items_count)}.`
          : `Se archivó ${name}.`,
        to: {
          name: 'admin-products-archived-attributes',
          query: { buscar: name, categoria: String(attribute.category_id) },
        },
        undo: () => recoverValueService(option.id),
        onUndone: () => onUndone(value),
      })
    } catch (error) {
      notify(
        'error',
        'No se pudo archivar el valor',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isSubmitting.value = false
    }
  }

  return { isOpen, isSubmitting, target, preview, open, confirm }
}
