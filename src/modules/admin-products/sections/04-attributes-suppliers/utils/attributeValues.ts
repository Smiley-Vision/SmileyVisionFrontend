import type { VariationValueType } from '@/modules/admin-products/interfaces/Variation'

/** Longest value the backend stores (variation_options.value). */
export const MAX_VALUE_LENGTH = 20

/** One editable value of a form; `key` identifies the row while values change. */
export interface ValueRow {
  key: number
  value: string
}

let lastRowKey = 0

export function createValueRow(value = ''): ValueRow {
  lastRowKey += 1
  return { key: lastRowKey, value }
}

/** Rows with something written; blank rows are ignored on submit. */
export function filledRows(rows: ValueRow[]): ValueRow[] {
  return rows.filter((row) => row.value.trim() !== '')
}

/** Optional sign and decimal point ("-0.25", "+2", "18"); no exponents. Same as the backend. */
export function isNumericValue(value: string): boolean {
  return /^[+-]?\d+(\.\d+)?$/.test(value.trim())
}

/**
 * What two values share when they are "the same": the number itself for numeric attributes
 * ("0.50" and "+0.5"), case-insensitive text otherwise. Mirrors the backend.
 */
export function valueComparisonKey(value: string, type: VariationValueType): string {
  const trimmed = value.trim()

  if (type === 'decimal' && isNumericValue(trimmed)) return String(Number(trimmed) + 0)

  return trimmed.toLocaleLowerCase('es')
}

/**
 * Errors of the filled rows, by row key: not numeric (for numeric attributes), repeated
 * among the rows, or already one of the attribute's `existing` values.
 */
export function validateValueRows(
  rows: ValueRow[],
  type: VariationValueType,
  existing: string[] = [],
): Record<number, string> {
  const errors: Record<number, string> = {}
  const seen = new Map<string, 'existing' | 'new'>(
    existing.map((value) => [valueComparisonKey(value, type), 'existing']),
  )

  for (const row of filledRows(rows)) {
    const value = row.value.trim()

    if (value.length > MAX_VALUE_LENGTH) {
      errors[row.key] = `Cada valor debe contener, a lo sumo, ${MAX_VALUE_LENGTH} caracteres.`
      continue
    }

    if (type === 'decimal' && !isNumericValue(value)) {
      errors[row.key] = `El valor "${value}" no es numérico.`
      continue
    }

    const key = valueComparisonKey(value, type)
    const previous = seen.get(key)

    if (previous === 'existing') errors[row.key] = `El valor "${value}" ya existe para el atributo.`
    else if (previous === 'new') errors[row.key] = `El valor "${value}" está repetido.`
    else seen.set(key, 'new')
  }

  return errors
}

/**
 * Backend field errors (`values.<n>`, n being the position among the submitted rows) by row
 * key; `values` itself is returned apart, for the list as a whole.
 */
export function mapServerValueErrors(
  errors: Record<string, string[]> | undefined,
  submittedRows: ValueRow[],
): { rows: Record<number, string>; list?: string } {
  const rows: Record<number, string> = {}

  for (const [field, messages] of Object.entries(errors ?? {})) {
    const match = /^values\.(\d+)$/.exec(field)
    const row = match ? submittedRows[Number(match[1])] : undefined
    if (row && messages[0]) rows[row.key] = messages[0]
  }

  return { rows, list: errors?.values?.[0] }
}
