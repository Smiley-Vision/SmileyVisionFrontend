import { z } from 'zod'

import type { ProductCategorySlug } from '@/modules/admin-products/composables/useProductCatalog'
import type { Variation } from '@/modules/admin-products/interfaces/Variation'

/** Variations already captured by a dedicated part of the form (the lens series ranges). */
const BUILT_IN_VARIATIONS: Partial<Record<ProductCategorySlug, string[]>> = {
  micas: ['esfera', 'cilindro'],
}

/**
 * Only frames create one item per combination, so only they accept several values per
 * attribute. Equipment has a single item, and lens SKUs only encode sphere and cylinder.
 */
export function allowsMultipleValues(slug: ProductCategorySlug | ''): boolean {
  return slug === 'armazones'
}

/** The variations to show under "Atributos". Those without options can't be answered: skipped. */
export function getAttributeVariations(
  slug: ProductCategorySlug | '',
  variations: Variation[],
): Variation[] {
  const builtIn = (slug && BUILT_IN_VARIATIONS[slug]) || []

  return variations.filter(
    (variation) =>
      variation.variation_options.length > 0 &&
      !builtIn.includes(variation.name.trim().toLowerCase()),
  )
}

export function attributeFieldName(variationId: number): string {
  return `attribute_${variationId}`
}

/** One required form field per attribute. */
export function buildAttributesShape(
  variations: Variation[],
  multiple: boolean,
): Record<string, z.ZodType> {
  return Object.fromEntries(
    variations.map((variation) => {
      const error = `Selecciona un valor para "${variation.name}".`

      return [
        attributeFieldName(variation.id),
        multiple ? z.array(z.number(), { error }).min(1, { error }) : z.number({ error }),
      ]
    }),
  )
}
