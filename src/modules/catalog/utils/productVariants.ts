import type { ProductConfiguration } from '@/modules/catalog/interfaces/ProductConfiguration'
import type { ProductItem } from '@/modules/catalog/interfaces/ProductItem'

export interface ProductVariation {
  name: string
  options: string[]
}

export interface ProductVariantEntry {
  item: ProductItem
  configByVariation: Record<string, string>
}

export interface ProductVariantData {
  variations: ProductVariation[]
  items: ProductVariantEntry[]
}

function normalizeVariationName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const VARIATION_DISPLAY_ORDER: Record<string, number> = { color: 1, material: 2 }

function sortVariations(left: ProductVariation, right: ProductVariation): number {
  const leftOrder = VARIATION_DISPLAY_ORDER[normalizeVariationName(left.name)] ?? 99
  const rightOrder = VARIATION_DISPLAY_ORDER[normalizeVariationName(right.name)] ?? 99

  if (leftOrder !== rightOrder) return leftOrder - rightOrder
  return left.name.localeCompare(right.name, 'es')
}

/**
 * Builds the variation/option matrix of a product straight from
 * `GET /product-configurations/{item}` (flat `{variation, value}` pairs per
 * item). Nothing depends on the category: whatever attributes the items have are
 * the ones displayed, and a product without any has no variations.
 */
export function buildProductVariantData(
  items: ProductItem[],
  configurationsByItemId: Map<number, ProductConfiguration[]>,
): ProductVariantData {
  const optionsByVariation = new Map<string, Set<string>>()

  const entries: ProductVariantEntry[] = items.map((item) => {
    const configurations = configurationsByItemId.get(item.id) ?? []
    const configByVariation: Record<string, string> = {}

    for (const configuration of configurations) {
      configByVariation[configuration.variation] = configuration.value

      if (!optionsByVariation.has(configuration.variation)) {
        optionsByVariation.set(configuration.variation, new Set())
      }
      optionsByVariation.get(configuration.variation)!.add(configuration.value)
    }

    return { item, configByVariation }
  })

  const variations = [...optionsByVariation.entries()]
    .map(([name, options]) => ({
      name,
      options: [...options].sort((left, right) => left.localeCompare(right, 'es')),
    }))
    .sort(sortVariations)

  return { variations, items: entries }
}

/** Whether some item has the option together with the rest of the current selection. */
export function isOptionAvailable(
  variantData: ProductVariantData,
  selectedOptions: Record<string, string>,
  variationName: string,
  optionValue: string,
): boolean {
  const otherSelections = Object.entries(selectedOptions).filter(([name]) => name !== variationName)

  return variantData.items.some(
    (entry) =>
      entry.configByVariation[variationName] === optionValue &&
      otherSelections.every(([name, value]) => entry.configByVariation[name] === value),
  )
}

function hasStock(entry: ProductVariantEntry): boolean {
  return Number(entry.item.stock ?? 0) > 0
}

/** The item a product page opens on: the first one that can be bought, if any. */
export function findDefaultItem(variantData: ProductVariantData): ProductVariantEntry | null {
  return variantData.items.find(hasStock) ?? variantData.items[0] ?? null
}

/**
 * The item to switch to when an option is chosen. Not every combination exists, so it may have to
 * change other options: it keeps the current ones giving priority to the variations displayed
 * first, and then prefers items in stock. That priority is what makes every item reachable, by
 * choosing its options in display order.
 */
export function findItemWithOption(
  variantData: ProductVariantData,
  selectedOptions: Record<string, string>,
  variationName: string,
  optionValue: string,
): ProductVariantEntry | null {
  let candidates = variantData.items.filter(
    (entry) => entry.configByVariation[variationName] === optionValue,
  )

  for (const { name } of variantData.variations) {
    if (name === variationName) continue

    const keepingOption = candidates.filter(
      (entry) => entry.configByVariation[name] === selectedOptions[name],
    )

    if (keepingOption.length > 0) candidates = keepingOption
  }

  return candidates.find(hasStock) ?? candidates[0] ?? null
}
