import { type Ref, computed, ref, watch } from 'vue'

import type { Variation } from '@/modules/admin-products/interfaces/Variation'
import type { ApiProblemDetails } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import { addAttributeValuesService } from '../services/attributesSuppliersService'
import { useValueRows } from './useValueRows'

/**
 * New values of an existing attribute (RF-ATR-005), written in its details dialog. `submit`
 * answers the attribute with every value, or null when validation failed.
 */
export function useNewAttributeValues(attribute: Ref<Variation | null>) {
  const notify = useAppToast()
  const isSubmitting = ref(false)

  const values = useValueRows(() => attribute.value?.value_type ?? 'string')

  const canAddValues = computed(() => attribute.value?.has_fixed_options !== true)
  const canSubmit = computed(() => values.hasValues.value && !isSubmitting.value)

  // Another attribute (or the dialog closed): drop what was written.
  watch(() => attribute.value?.id, values.reset)

  async function submit(): Promise<Variation | null> {
    const current = attribute.value
    if (!current || !canSubmit.value) return null

    const existing = current.variation_options.map((option) => option.value)
    if (!values.validate(existing)) return null

    const submitted = values.filled.value
    isSubmitting.value = true

    try {
      const updated = await addAttributeValuesService(
        current.id,
        submitted.map((row) => row.value.trim()),
      )

      const count = submitted.length
      notify(
        'success',
        'Valores añadidos',
        `Se ${count === 1 ? 'añadió 1 valor' : `añadieron ${count} valores`} a "${updated.name}".`,
      )
      values.reset()

      return updated
    } catch (error) {
      // smileyApi already rejects with the Problem Details.
      const problem = error as ApiProblemDetails
      if (!values.applyServerErrors(problem.errors, submitted)) {
        notify('error', 'No se pudieron añadir los valores', problem.detail)
      }

      return null
    } finally {
      isSubmitting.value = false
    }
  }

  return { values, isSubmitting, canAddValues, canSubmit, submit }
}
