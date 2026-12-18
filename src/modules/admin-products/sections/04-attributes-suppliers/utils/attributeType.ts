import type { VariationValueType } from '@/modules/admin-products/interfaces/Variation'

const ATTRIBUTE_TYPE_LABELS: Record<VariationValueType, string> = {
  string: 'Texto',
  decimal: 'Numérico',
}

/** Label of an attribute's value type, as the admin reads it ("Texto", "Numérico"). */
export function attributeTypeLabel(valueType: VariationValueType): string {
  return ATTRIBUTE_TYPE_LABELS[valueType] ?? ATTRIBUTE_TYPE_LABELS.string
}
