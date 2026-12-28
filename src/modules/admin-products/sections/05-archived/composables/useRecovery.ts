import { type Ref, computed, ref, shallowRef, watch } from 'vue'

import {
  recoverItemService,
  recoverProductService,
  recoverSupplierService,
  recoverValueService,
} from '@/modules/admin-products/services/archivingService'
import { itemsLabel, productsLabel } from '@/modules/admin-products/utils/countLabel'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import type {
  ArchivedEntity,
  ItemsRecoveryPreview,
  SupplierRecoveryPreview,
} from '../interfaces/Archive'
import {
  getProductRecoveryPreviewService,
  getSupplierRecoveryPreviewService,
  getValueRecoveryPreviewService,
} from '../services/archiveService'

/**
 * Recovers the entity set as `target` once confirmed; null closes the dialog. All but the items
 * first load what would come back with them.
 */
export function useRecovery(target: Ref<ArchivedEntity | null>, onRecovered: () => void) {
  const notify = useAppToast()

  /** Kept after closing, so the dialog doesn't go blank while it fades out. */
  const shown = shallowRef<ArchivedEntity | null>(null)
  /** Of a base product or an attribute value; null while loading. */
  const itemsPreview = shallowRef<ItemsRecoveryPreview | null>(null)
  /** Of a supplier; null while loading. */
  const supplierPreview = shallowRef<SupplierRecoveryPreview | null>(null)
  const isSubmitting = ref(false)

  const isOpen = computed({
    get: () => target.value !== null,
    set: (open) => {
      if (!open) target.value = null
    },
  })

  async function loadPreview(entity: ArchivedEntity) {
    if (entity.type === 'item') return

    if (entity.type === 'supplier') {
      const { category, supplier } = entity.entity
      const response = await getSupplierRecoveryPreviewService(category.id, supplier.id)
      if (target.value === entity) supplierPreview.value = response
      return
    }

    const response = await (entity.type === 'product'
      ? getProductRecoveryPreviewService(entity.entity.id)
      : getValueRecoveryPreviewService(entity.entity.id))
    if (target.value === entity) itemsPreview.value = response
  }

  watch(target, async (entity) => {
    if (!entity) return

    shown.value = entity
    itemsPreview.value = null
    supplierPreview.value = null

    try {
      await loadPreview(entity)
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

  async function recover({ type, entity }: ArchivedEntity) {
    switch (type) {
      case 'item': {
        await recoverItemService(entity.id)
        notify('success', 'Ítem recuperado', `Se recuperó 1 ítem (SKU ${entity.SKU}).`)
        return
      }
      case 'product': {
        const { items_count } = await recoverProductService(entity.id)
        notify(
          'success',
          'Producto recuperado',
          items_count
            ? `Se recuperaron 1 producto base y ${itemsLabel(items_count)}.`
            : 'Se recuperó 1 producto base.',
        )
        return
      }
      case 'variation_option': {
        const { items_count } = await recoverValueService(entity.id)
        notify(
          'success',
          'Valor recuperado',
          items_count
            ? `Se han recuperado 1 valor y ${itemsLabel(items_count)}.`
            : 'Se ha recuperado 1 valor.',
        )
        return
      }
      case 'supplier': {
        const { products_count, items_count } = await recoverSupplierService(
          entity.category.id,
          entity.supplier.id,
        )
        notify(
          'success',
          'Proveedor recuperado',
          products_count
            ? `Se han recuperado 1 proveedor, ${productsLabel(products_count)} y ${itemsLabel(items_count)}.`
            : 'Se ha recuperado 1 proveedor.',
        )
      }
    }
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

  return { isOpen, shown, itemsPreview, supplierPreview, isSubmitting, confirm }
}
