import type { ProductCategorySlug } from '@/modules/admin-products/composables/useProductCatalog'

/** Color dot that identifies each category across the section (tabs, selectors). */
export const CATEGORY_DOT_CLASSES: Record<ProductCategorySlug, string> = {
  equipos: 'bg-sky-400',
  armazones: 'bg-emerald-500',
  micas: 'bg-violet-400',
}

/** A category as the section's selectors offer it. */
export interface CategoryOption {
  id: number
  name: string
  slug: ProductCategorySlug
}
