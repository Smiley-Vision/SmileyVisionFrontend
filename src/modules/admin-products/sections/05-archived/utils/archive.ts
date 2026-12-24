import type { RouteLocationRaw } from 'vue-router'

import type { ArchiveReason, ArchivedItem, ArchivedProduct } from '../interfaces/Archive'

/** Items have no name in the database: "[base product] · [values]" stands for it. */
export function archivedItemName(item: Pick<ArchivedItem, 'product' | 'variation_options'>) {
  const values = item.variation_options.map((option) => option.value).join(', ')
  return values ? `${item.product.name} · ${values}` : item.product.name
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
  /** Missing while that view doesn't exist. */
  to?: RouteLocationRaw
}

export function productBlockers(product: ArchivedProduct): RecoveryBlocker[] {
  return product.reasons
    .filter((reason) => reason.type === 'supplier')
    .map(() => ({
      key: 'supplier',
      subject: 'el proveedor',
      name: product.supplier.name,
      section: 'Proveedores',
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
