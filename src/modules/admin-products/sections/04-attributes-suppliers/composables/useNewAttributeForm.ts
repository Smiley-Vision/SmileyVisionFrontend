import { computed, ref, watch } from 'vue'

import type { Variation, VariationValueType } from '@/modules/admin-products/interfaces/Variation'
import type { ApiProblemDetails } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import { createAttributeService } from '../services/attributesSuppliersService'
import { normalizeSearchText } from '../utils/filterByName'
import { useValueRows } from './useValueRows'

/** Longest attribute name the backend stores (variations.name). */
export const MAX_ATTRIBUTE_NAME_LENGTH = 40

interface NewAttributeFormOptions {
  /** Attributes the category already has, to catch a repeated name before submitting. */
  attributesOf: (categoryId: number) => Variation[]
  categoryNameOf: (categoryId: number) => string
}

/**
 * "Nuevo atributo" (RF-ATR-003): name, category, type and initial values. `submit` answers the
 * created attribute, or null when validation (local or backend) failed.
 */
export function useNewAttributeForm({ attributesOf, categoryNameOf }: NewAttributeFormOptions) {
  const notify = useAppToast()

  const name = ref('')
  const categoryId = ref<number | null>(null)
  const valueType = ref<VariationValueType>('string')
  const nameError = ref<string | undefined>()
  const isSubmitting = ref(false)

  const values = useValueRows(valueType, 1)

  const canSubmit = computed(
    () =>
      name.value.trim() !== '' &&
      categoryId.value !== null &&
      values.hasValues.value &&
      !isSubmitting.value,
  )

  watch(name, () => (nameError.value = undefined))
  // The repeated name belongs to the category it was checked against.
  watch(categoryId, () => (nameError.value = undefined))
  // A value that was "not numeric" may be fine as text, and the other way round.
  watch(valueType, () => (values.rowErrors.value = {}))

  /** Clean form (CA-8), set to the category being viewed (CA-3). */
  function reset(defaultCategoryId: number | null) {
    name.value = ''
    categoryId.value = defaultCategoryId
    valueType.value = 'string'
    nameError.value = undefined
    values.reset()
  }

  function validateName(): boolean {
    const trimmed = name.value.trim()

    if (trimmed.length > MAX_ATTRIBUTE_NAME_LENGTH) {
      nameError.value = `El nombre debe contener, a lo sumo, ${MAX_ATTRIBUTE_NAME_LENGTH} caracteres.`
    } else if (
      categoryId.value !== null &&
      attributesOf(categoryId.value).some(
        (attribute) => normalizeSearchText(attribute.name) === normalizeSearchText(trimmed),
      )
    ) {
      nameError.value = `Ya existe un atributo "${trimmed}" en ${categoryNameOf(categoryId.value)}.`
    }

    return nameError.value === undefined
  }

  async function submit(): Promise<Variation | null> {
    if (!canSubmit.value || categoryId.value === null) return null

    // Both run so every error shows at once.
    const isNameValid = validateName()
    const areValuesValid = values.validate()
    if (!isNameValid || !areValuesValid) return null

    const submitted = values.filled.value
    isSubmitting.value = true

    try {
      const attribute = await createAttributeService({
        category_id: categoryId.value,
        name: name.value.trim(),
        value_type: valueType.value,
        values: submitted.map((row) => row.value.trim()),
      })

      const count = attribute.variation_options.length
      notify(
        'success',
        'Atributo creado',
        `Se creó "${attribute.name}" en ${categoryNameOf(attribute.category_id)} con ${count} ${count === 1 ? 'valor inicial' : 'valores iniciales'}.`,
      )

      return attribute
    } catch (error) {
      // smileyApi already rejects with the Problem Details.
      const problem = error as ApiProblemDetails
      nameError.value = problem.errors?.name?.[0]
      const shownInForm = values.applyServerErrors(problem.errors, submitted) || !!nameError.value

      if (!shownInForm) notify('error', 'No se pudo crear el atributo', problem.detail)

      return null
    } finally {
      isSubmitting.value = false
    }
  }

  return { name, categoryId, valueType, nameError, isSubmitting, canSubmit, values, reset, submit }
}
