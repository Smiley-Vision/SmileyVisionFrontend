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
  /** Esfera and Cilindro: the lens batch relies on their measures, so no values can be added. */
  has_fixed_options?: boolean
  variation_options: VariationOption[]
}
