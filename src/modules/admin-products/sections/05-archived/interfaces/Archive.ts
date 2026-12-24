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

/** Archived elements per entity. */
export interface ArchiveSummary {
  products: number
  items: number
  variation_options: number
  suppliers: number
}

/** Suppliers with archived products and products with archived items. */
export interface ArchiveFilterOptions {
  suppliers: NamedEntity[]
  products: NamedEntity[]
}
