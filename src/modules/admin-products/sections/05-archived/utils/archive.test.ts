import { describe, expect, it } from 'vitest'

import type { ArchivedItem, ItemArchiveReason } from '../interfaces/Archive'
import {
  archivedItemName,
  blockerMessage,
  canRecoverManually,
  itemBlockers,
  reasonLabel,
} from './archive'

const red = { id: 7, variation: 'Color', value: 'Rojo' }

const individually: ItemArchiveReason = {
  type: 'individually',
  label: 'Archivado individualmente',
  variation_option: null,
}
const baseProduct: ItemArchiveReason = {
  type: 'base_product',
  label: 'Producto base archivado',
  variation_option: null,
}
const redArchived: ItemArchiveReason = {
  type: 'variation_option',
  label: 'Valor archivado',
  variation_option: red,
}

const item = (reasons: ItemArchiveReason[]): ArchivedItem => ({
  id: 1,
  SKU: 'ARM-003',
  product: { id: 3, name: 'Armazón modelo A', is_archived: true },
  variation_options: [red, { id: 9, variation: 'Material', value: 'Metal' }],
  archived_at: '2026-12-02T06:00:00.000000Z',
  reasons,
})

describe('archivedItemName', () => {
  it('joins the base product and the values', () => {
    expect(archivedItemName(item([]))).toBe('Armazón modelo A · Rojo, Metal')
  })

  it('is the product name alone for an item without values', () => {
    expect(archivedItemName({ ...item([]), variation_options: [] })).toBe('Armazón modelo A')
  })
})

describe('reasonLabel', () => {
  it('details the archived value only when there is one', () => {
    expect(reasonLabel(redArchived)).toBe('Valor archivado: Color Rojo')
    expect(reasonLabel(baseProduct)).toBe('Producto base archivado')
  })
})

describe('canRecoverManually', () => {
  it('requires "individually" to be the only reason', () => {
    expect(canRecoverManually([individually])).toBe(true)
    expect(canRecoverManually([individually, redArchived])).toBe(false)
    expect(canRecoverManually([baseProduct])).toBe(false)
  })
})

describe('itemBlockers', () => {
  it('gives one blocker per reason other than "individually"', () => {
    expect(itemBlockers(item([individually]))).toEqual([])
    expect(
      itemBlockers(item([individually, baseProduct, redArchived])).map(blockerMessage),
    ).toEqual([
      'No se puede recuperar de forma individual mientras el producto base Armazón modelo A siga archivado. Recupérelo desde Archivados → Productos.',
      'No se puede recuperar de forma individual mientras el valor Color: Rojo siga archivado. Recupérelo desde Archivados → Atributos.',
    ])
  })
})
