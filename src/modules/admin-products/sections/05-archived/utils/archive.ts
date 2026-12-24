import type { RouteLocationRaw } from 'vue-router'

import type {
  ArchiveReason,
  ArchivedEntity,
  ArchivedItem,
  ArchivedProduct,
  ArchivedVariationOption,
  ItemArchiveReason,
  NamedEntity,
} from '../interfaces/Archive'

export const REASON_LABELS: Record<ArchiveReason['type'], string> = {
  individually: 'Archivado individualmente',
  supplier: 'Proveedor padre archivado',
  base_product: 'Producto base archivado',
  variation_option: 'Valor archivado',
}

/** The only reason attribute values and suppliers can have, so the backend doesn't send it. */
export const INDIVIDUALLY: ArchiveReason[] = [
  { type: 'individually', label: REASON_LABELS.individually },
]

/** Options of a filter by reason. */
export function reasonOptions<T extends ArchiveReason['type']>(...types: T[]) {
  return types.map((type) => ({ value: type, label: REASON_LABELS[type] }))
}

/** Options of a filter by category, supplier, product... */
export function toOptions(entities: NamedEntity[]) {
  return entities.map(({ id, name }) => ({ value: id, label: name }))
}

/** Items have no name in the database: "[base product] · [values]" stands for it. */
export function archivedItemName(item: Pick<ArchivedItem, 'product' | 'variation_options'>) {
  const values = item.variation_options.map((option) => option.value).join(', ')
  return values ? `${item.product.name} · ${values}` : item.product.name
}

/** "[attribute]: [value]", e.g. "Color: Rojo". */
export function archivedValueName(option: Pick<ArchivedVariationOption, 'variation' | 'value'>) {
  return `${option.variation.name}: ${option.value}`
}

/** Text of a reason's tag, e.g. "Valor archivado: Color Rojo". */
export function reasonLabel(reason: ArchiveReason) {
  const option = 'variation_option' in reason ? reason.variation_option : null
  return option ? `${reason.label}: ${option.variation} ${option.value}` : reason.label
}

/** Only what was archived individually, and for no other reason, is recovered by hand. */
export function canRecoverManually(reasons: ArchiveReason[]) {
  return reasons.length === 1 && reasons[0].type === 'individually'
}

/** Something archived that keeps an entity archived, and where to recover it. */
export interface RecoveryBlocker {
  key: string
  /** E.g. "el producto base". */
  subject: string
  name: string
  /** View of Archivados that recovers it. */
  section: string
  /** That view, already filtered by the blocker. */
  to: RouteLocationRaw
}

export function productBlockers(product: ArchivedProduct): RecoveryBlocker[] {
  return product.reasons
    .filter((reason) => reason.type === 'supplier')
    .map(() => ({
      key: 'supplier',
      subject: 'el proveedor',
      name: product.supplier.name,
      section: 'Proveedores',
      to: {
        name: 'admin-products-archived-suppliers',
        query: { buscar: product.supplier.name, categoria: String(product.category.id) },
      },
    }))
}

export function itemBlockers(item: ArchivedItem): RecoveryBlocker[] {
  return item.reasons.flatMap((reason): RecoveryBlocker[] => {
    if (reason.type === 'base_product') {
      return [
        {
          key: 'base_product',
          subject: 'el producto base',
          name: item.product.name,
          section: 'Productos',
          to: {
            name: 'admin-products-archived-products',
            query: { buscar: item.product.name },
          },
        },
      ]
    }

    if (reason.type === 'variation_option' && reason.variation_option) {
      const { id, variation, value } = reason.variation_option
      return [
        {
          key: `variation_option-${id}`,
          subject: 'el valor',
          name: `${variation}: ${value}`,
          section: 'Atributos',
          to: {
            name: 'admin-products-archived-attributes',
            query: { buscar: `${variation}: ${value}` },
          },
        },
      ]
    }

    return []
  })
}

/** Plain-text version of the blocker's note, for tooltips. */
export function blockerMessage({ subject, name, section }: RecoveryBlocker) {
  return `No se puede recuperar de forma individual mientras ${subject} ${name} siga archivado. Recupérelo desde Archivados → ${section}.`
}

/** What a row of "Todos" shows, whatever the entity's type. */
export interface EntityRow {
  /** Unique among all types. */
  key: string
  typeLabel: string
  name: string
  /** Next to the name: the SKU, or the category that tells apart two entities named the same. */
  detail?: string
  reasons: ArchiveReason[]
  blockers: RecoveryBlocker[]
  archivedAt: string
}

export const ENTITY_TYPE_LABELS: Record<ArchivedEntity['type'], string> = {
  item: 'Ítem',
  product: 'Producto base',
  variation_option: 'Valor',
  supplier: 'Proveedor',
}

export function toEntityRow({ type, entity }: ArchivedEntity): EntityRow {
  const common = { typeLabel: ENTITY_TYPE_LABELS[type], archivedAt: entity.archived_at }

  switch (type) {
    case 'item':
      return {
        ...common,
        key: `${type}-${entity.id}`,
        name: archivedItemName(entity),
        detail: entity.SKU,
        reasons: entity.reasons,
        blockers: itemBlockers(entity),
      }
    case 'product':
      return {
        ...common,
        key: `${type}-${entity.id}`,
        name: entity.name,
        reasons: entity.reasons,
        blockers: productBlockers(entity),
      }
    case 'variation_option':
      return {
        ...common,
        key: `${type}-${entity.id}`,
        name: archivedValueName(entity),
        detail: entity.category.name,
        reasons: INDIVIDUALLY,
        blockers: [],
      }
    case 'supplier':
      return {
        ...common,
        key: `${type}-${entity.supplier.id}-${entity.category.id}`,
        name: entity.supplier.name,
        detail: entity.category.name,
        reasons: INDIVIDUALLY,
        blockers: [],
      }
  }
}

/** What keeps an item archived once the given value is recovered; empty if it comes back. */
export function reasonsAfterValue(item: ArchivedItem, optionId: number) {
  return item.reasons
    .filter((reason) => reason.variation_option?.id !== optionId)
    .map((reason) => remainingReasonLabel(reason, 'Otro valor de atributo archivado'))
}

/** What keeps an item archived once its base product is recovered; empty if it comes back. */
export function reasonsAfterProduct(item: ArchivedItem) {
  return item.reasons
    .filter((reason) => reason.type !== 'base_product')
    .map((reason) => remainingReasonLabel(reason, 'Valor de atributo archivado'))
}

/** What keeps a product archived once its supplier is recovered; empty if it comes back. */
export function reasonsAfterSupplier(product: ArchivedProduct) {
  return product.reasons.filter((reason) => reason.type !== 'supplier').map(reasonLabel)
}

function remainingReasonLabel(reason: ItemArchiveReason, valueLabel: string) {
  const option = reason.variation_option
  return option ? `${valueLabel}: ${option.variation} ${option.value}` : reason.label
}
