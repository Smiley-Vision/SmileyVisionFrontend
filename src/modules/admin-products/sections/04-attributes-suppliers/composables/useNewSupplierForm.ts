import { computed, ref, watch } from 'vue'

import type { Supplier } from '@/modules/admin-products/interfaces/Supplier'
import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import {
  attachSupplierService,
  createSupplierService,
  getAllSuppliersService,
} from '../services/attributesSuppliersService'

/** Longest supplier name the backend stores (suppliers.name). */
export const MAX_SUPPLIER_NAME_LENGTH = 20

/** "Nuevo": a supplier that doesn't exist yet. "Existente": one already in another category. */
export type SupplierMode = 'new' | 'existing'

/**
 * "Nuevo proveedor" (RF-ATR-008). `submit` answers the supplier added to the category, or null
 * when the backend refused it; the reason shows under the field it concerns, as in the attribute
 * forms (a name already registered, a supplier already in the category).
 */
export function useNewSupplierForm(categoryNameOf: (categoryId: number) => string) {
  const notify = useAppToast()

  const mode = ref<SupplierMode>('new')
  const name = ref('')
  const supplierId = ref<number | null>(null)
  const categoryId = ref<number | null>(null)
  const isSubmitting = ref(false)
  /** Under "Nombre": the `name` error in "Nuevo", the `supplier_id` one in "Existente". */
  const nameError = ref<string | undefined>()
  const categoryError = ref<string | undefined>()

  const allSuppliers = ref<Supplier[]>([])
  const isLoadingSuppliers = ref(false)

  const canSubmit = computed(
    () =>
      categoryId.value !== null &&
      !isSubmitting.value &&
      (mode.value === 'new' ? name.value.trim() !== '' : supplierId.value !== null),
  )

  async function loadSuppliers() {
    isLoadingSuppliers.value = true

    try {
      const suppliers = await getAllSuppliersService()
      allSuppliers.value = [...suppliers].sort((a, b) => a.name.localeCompare(b.name, 'es'))
    } catch (error) {
      notify('error', 'No se pudieron cargar los proveedores', (error as ApiProblemDetails).detail)
    } finally {
      isLoadingSuppliers.value = false
    }
  }

  // Every error depends on the name, the supplier and the category together.
  watch([mode, name, supplierId, categoryId], () => {
    nameError.value = undefined
    categoryError.value = undefined
  })

  // The full list is only needed to pick an existing supplier; fetched fresh on each opening.
  watch(mode, (current) => {
    if (current === 'existing' && allSuppliers.value.length === 0) loadSuppliers()
  })

  function reset(defaultCategoryId: number | null) {
    mode.value = 'new'
    name.value = ''
    supplierId.value = null
    categoryId.value = defaultCategoryId
    allSuppliers.value = []
    nameError.value = undefined
    categoryError.value = undefined
  }

  async function submit(): Promise<{ supplier: Supplier; categoryId: number } | null> {
    if (!canSubmit.value || categoryId.value === null) return null

    const targetCategoryId = categoryId.value
    const categoryName = categoryNameOf(targetCategoryId)
    isSubmitting.value = true

    try {
      const supplier =
        mode.value === 'new'
          ? await createSupplierService(name.value.trim(), targetCategoryId)
          : await attachSupplierService(targetCategoryId, supplierId.value as number)

      notify(
        'success',
        'Proveedor añadido',
        mode.value === 'new'
          ? `Se registró "${supplier.name}" como proveedor de ${categoryName}.`
          : `"${supplier.name}" ahora también es proveedor de ${categoryName}.`,
      )

      return { supplier, categoryId: targetCategoryId }
    } catch (error) {
      // smileyApi already rejects with the Problem Details.
      const problem = error as ApiProblemDetails
      nameError.value = problem.errors?.[mode.value === 'new' ? 'name' : 'supplier_id']?.[0]
      categoryError.value = problem.errors?.category_id?.[0]

      if (!nameError.value && !categoryError.value) {
        notify('error', 'No se pudo añadir el proveedor', firstProblemMessage(problem))
      }

      return null
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    mode,
    name,
    supplierId,
    categoryId,
    isSubmitting,
    nameError,
    categoryError,
    canSubmit,
    allSuppliers,
    isLoadingSuppliers,
    reset,
    submit,
  }
}
