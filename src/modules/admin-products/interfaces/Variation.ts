export interface VariationOption {
  id: number
  value: string
}

/** Kind of value every option of the variation holds: free text or a decimal measure. */
export type VariationValueType = 'string' | 'decimal'

export interface Variation {
  id: number
  category_id: number
  name: string
  value_type: VariationValueType
  variation_options: VariationOption[]
}
