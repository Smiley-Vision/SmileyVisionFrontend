import { type Ref, computed, ref, shallowRef, watch } from 'vue'

import {
  recoverItemService,
  recoverProductService,
} from '@/modules/admin-products/services/archivingService'
import { itemsLabel } from '@/modules/admin-products/utils/countLabel'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import type {
  ArchivedEntity,
  ArchivedItem,
  ArchivedProduct,
  ProductRecoveryPreview,
} from '../interfaces/Archive'
import { getProductRecoveryPreviewService } from '../services/archiveService'

type RecoverableEntity =
  { type: 'product'; entity: ArchivedProduct } | { type: 'item'; entity: ArchivedItem }

function isRecoverable(target: ArchivedEntity): target is RecoverableEntity {
  return target.type === 'product' || target.type === 'item'
}

/**
 * Recovers the entity set as `target` once confirmed; null closes the dialog. A base product
 * first loads what would come back with it.
 */
export function useRecovery(target: Ref<ArchivedEntity | null>, onRecovered: () => void) {
  const notify = useAppToast()

  /** Kept after closing, so the dialog doesn't go blank while it fades out. */
  const shown = shallowRef<RecoverableEntity | null>(null)
  /** Only for base products; null while loading. */
  const preview = ref<ProductRecoveryPreview | null>(null)
  const isSubmitting = ref(false)

  const isOpen = computed({
    get: () => target.value !== null && isRecoverable(target.value),
    set: (open) => {
      if (!open) target.value = null
    },
  })

  watch(target, async (entity) => {
    if (!entity) return

    // TODO: recover attribute values and suppliers.
    if (!isRecoverable(entity)) {
      target.value = null
      notify(
        'info',
        'Próximamente',
        'La recuperación de valores de atributo y proveedores aún no está disponible.',
      )
      return
    }

    shown.value = entity
    preview.value = null
    if (entity.type !== 'product') return

    try {
      const response = await getProductRecoveryPreviewService(entity.entity.id)
      if (target.value === entity) preview.value = response
    } catch (error) {
      if (target.value !== entity) return

      target.value = null
      notify(
        'error',
        'No se pudo preparar la recuperación',
        firstProblemMessage(error as ApiProblemDetails),
      )
    }
  })

  async function recover({ type, entity }: RecoverableEntity) {
    if (type === 'item') {
      await recoverItemService(entity.id)
      notify('success', 'Ítem recuperado', `Se recuperó 1 ítem (SKU ${entity.SKU}).`)
      return
    }

    const { items_count } = await recoverProductService(entity.id)
    notify(
      'success',
      'Producto recuperado',
      items_count
        ? `Se recuperaron 1 producto base y ${itemsLabel(items_count)}.`
        : 'Se recuperó 1 producto base.',
    )
  }

  async function confirm() {
    if (!shown.value) return

    isSubmitting.value = true

    try {
      await recover(shown.value)
      target.value = null
      onRecovered()
    } catch (error) {
      notify('error', 'No se pudo recuperar', firstProblemMessage(error as ApiProblemDetails))
    } finally {
      isSubmitting.value = false
    }
  }

  return { isOpen, shown, preview, isSubmitting, confirm }
}
