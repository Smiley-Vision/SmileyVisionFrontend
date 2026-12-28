import { ref, shallowRef } from 'vue'

import { useArchivedToast } from '@/modules/admin-products/composables/useArchivedToast'
import type { ProductCategory } from '@/modules/admin-products/interfaces/ProductCategory'
import type { Supplier } from '@/modules/admin-products/interfaces/Supplier'
import {
  type SupplierArchivePreview,
  archiveSupplierService,
  getSupplierArchivePreviewService,
  recoverSupplierService,
} from '@/modules/admin-products/services/archivingService'
import { itemsLabel, productsLabel } from '@/modules/admin-products/utils/countLabel'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

export interface CategorySupplier {
  category: ProductCategory
  supplier: Supplier
}

/**
 * Archives a supplier in a category, after showing how many products and items go with it
 * (RF-ATR-010).
 */
export function useArchiveSupplier(
  onArchived: (target: CategorySupplier) => void,
  onUndone: (target: CategorySupplier) => void,
) {
  const notify = useAppToast()
  const notifyArchived = useArchivedToast()

  const isOpen = ref(false)
  const isSubmitting = ref(false)
  /** Kept after closing, so the dialog doesn't go blank while it fades out. */
  const target = shallowRef<CategorySupplier | null>(null)
  /** Null while loading. */
  const preview = ref<SupplierArchivePreview | null>(null)

  async function open(value: CategorySupplier) {
    target.value = value
    preview.value = null
    isOpen.value = true

    try {
      const response = await getSupplierArchivePreviewService(value.category.id, value.supplier.id)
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

    const { category, supplier } = value
    isSubmitting.value = true

    try {
      const { products_count, items_count } = await archiveSupplierService(category.id, supplier.id)
      isOpen.value = false
      onArchived(value)
      notifyArchived({
        summary: 'Proveedor archivado',
        message: products_count
          ? `Se archivaron ${supplier.name}, ${productsLabel(products_count)} y ${itemsLabel(items_count)}.`
          : `Se archivó ${supplier.name}.`,
        to: {
          name: 'admin-products-archived-suppliers',
          query: { buscar: supplier.name, categoria: String(category.id) },
        },
        undo: () => recoverSupplierService(category.id, supplier.id),
        onUndone: () => onUndone(value),
      })
    } catch (error) {
      notify(
        'error',
        'No se pudo archivar el proveedor',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isSubmitting.value = false
    }
  }

  return { isOpen, isSubmitting, target, preview, open, confirm }
}
