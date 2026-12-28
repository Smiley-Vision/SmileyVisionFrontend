export type ProductArchiveReasonType = 'individually' | 'supplier'
export type ItemArchiveReasonType = 'individually' | 'base_product' | 'variation_option'

export interface NamedEntity {
  id: number
  name: string
}

/** An attribute's value together with the attribute's name, e.g. Color + Rojo. */
export interface ItemVariationOption {
  id: number
  variation: string
  value: string
}

export interface ProductArchiveReason {
  type: ProductArchiveReasonType
  label: string
}

export interface ItemArchiveReason {
  type: ItemArchiveReasonType
  label: string
  /** The archived value; only for `variation_option` reasons. */
  variation_option: ItemVariationOption | null
}

export type ArchiveReason = ProductArchiveReason | ItemArchiveReason

export interface ArchivedProduct extends NamedEntity {
  category: NamedEntity
  supplier: NamedEntity
  archived_at: string
  archived_items_count: number
  reasons: ProductArchiveReason[]
}

export interface ArchivedItem {
  id: number
  SKU: string
  product: NamedEntity & { is_archived: boolean }
  variation_options: ItemVariationOption[]
  archived_at: string
  reasons: ItemArchiveReason[]
}

/** What recovering a base product or an attribute value would do to its items. */
export interface ItemsRecoveryPreview {
  /** Items that would come back with it. */
  items_count: number
  /** Items that another reason would keep archived, and the first of them. */
  kept_items_count: number
  kept_items: ArchivedItem[]
}

/** What recovering a supplier would do to its products and their items. */
export interface SupplierRecoveryPreview {
  products_count: number
  items_count: number
  kept_products_count: number
  kept_items_count: number
}

export interface ArchivedVariationOption {
  id: number
  value: string
  variation: NamedEntity
  category: NamedEntity
  archived_at: string
  /** Items archived because of this value. */
  affected_items_count: number
}

/** Suppliers are archived per category: the pair identifies the entity. */
export interface ArchivedSupplier {
  supplier: NamedEntity
  category: NamedEntity
  archived_at: string
  /** Products archived because of the supplier, and items archived because of those products. */
  affected_products_count: number
  affected_items_count: number
}

/** An archived entity of any type. */
export type ArchivedEntity =
  | { type: 'product'; entity: ArchivedProduct }
  | { type: 'item'; entity: ArchivedItem }
  | { type: 'variation_option'; entity: ArchivedVariationOption }
  | { type: 'supplier'; entity: ArchivedSupplier }

/** Archived elements per entity. */
export interface ArchiveSummary {
  products: number
  items: number
  variation_options: number
  suppliers: number
}

/**
 * Suppliers with archived products, products with archived items and attributes with archived
 * values.
 */
export interface ArchiveFilterOptions {
  suppliers: NamedEntity[]
  products: NamedEntity[]
  variations: (NamedEntity & { category_id: number })[]
}
