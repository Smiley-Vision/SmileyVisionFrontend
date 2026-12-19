import { type MaybeRefOrGetter, computed, ref, toValue } from 'vue'

import type { VariationValueType } from '@/modules/admin-products/interfaces/Variation'

import {
  type ValueRow,
  createValueRow,
  filledRows,
  mapServerValueErrors,
  validateValueRows,
} from '../utils/attributeValues'

/**
 * Editable list of values ("+ Nuevo valor", trash per row) shared by the new-attribute form and
 * the new-values form of an attribute. Errors are kept by row so each shows under its input.
 */
export function useValueRows(type: MaybeRefOrGetter<VariationValueType>, initialRows = 0) {
  const rows = ref<ValueRow[]>([])
  const rowErrors = ref<Record<number, string>>({})
  const listError = ref<string | undefined>()

  const filled = computed(() => filledRows(rows.value))
  const hasValues = computed(() => filled.value.length > 0)

  function reset() {
    rows.value = Array.from({ length: initialRows }, () => createValueRow())
    rowErrors.value = {}
    listError.value = undefined
  }

  function add() {
    rows.value.push(createValueRow())
    listError.value = undefined
  }

  function remove(key: number) {
    rows.value = rows.value.filter((row) => row.key !== key)
    delete rowErrors.value[key]
  }

  function update(key: number, value: string) {
    const row = rows.value.find((candidate) => candidate.key === key)
    if (row) row.value = value
    delete rowErrors.value[key]
    listError.value = undefined
  }

  /** Checks the filled rows; `existing` are the values the attribute already has. */
  function validate(existing: string[] = []): boolean {
    rowErrors.value = validateValueRows(rows.value, toValue(type), existing)
    return Object.keys(rowErrors.value).length === 0
  }

  /** Shows the backend's `values.<n>` errors; `submitted` are the rows sent, in order. */
  function applyServerErrors(errors: Record<string, string[]> | undefined, submitted: ValueRow[]) {
    const mapped = mapServerValueErrors(errors, submitted)
    rowErrors.value = mapped.rows
    listError.value = mapped.list
    return Object.keys(mapped.rows).length > 0 || mapped.list !== undefined
  }

  reset()

  return {
    rows,
    rowErrors,
    listError,
    filled,
    hasValues,
    reset,
    add,
    remove,
    update,
    validate,
    applyServerErrors,
  }
}
