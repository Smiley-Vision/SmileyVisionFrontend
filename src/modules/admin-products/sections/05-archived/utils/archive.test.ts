import { describe, expect, it } from 'vitest'

import type { ArchivedItem, ArchivedProduct, ItemArchiveReason } from '../interfaces/Archive'
import {
  archivedItemName,
  blockerMessage,
  canRecoverManually,
  itemBlockers,
  productBlockers,
  reasonLabel,
  reasonsAfterProduct,
  reasonsAfterSupplier,
  reasonsAfterValue,
  toEntityRow,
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

const product = (reasons: ArchivedProduct['reasons']): ArchivedProduct => ({
  id: 3,
  name: 'Equipo modelo A',
  category: { id: 30, name: 'Equipos' },
  supplier: { id: 10, name: 'Vision Tec' },
  archived_at: '2026-12-02T06:00:00.000000Z',
  archived_items_count: 1,
  reasons,
})

const bySupplier = { type: 'supplier', label: 'Proveedor padre archivado' } as const

describe('productBlockers', () => {
  it('links to the supplier in the product category', () => {
    expect(productBlockers(product([bySupplier]))[0].to).toEqual({
      name: 'admin-products-archived-suppliers',
      query: { buscar: 'Vision Tec', categoria: '30' },
    })
  })
})

describe('what stays archived after a recovery', () => {
  const metalArchived: ItemArchiveReason = {
    ...redArchived,
    variation_option: { id: 9, variation: 'Material', value: 'Metal' },
  }

  it('is nothing when the recovered origin was the only reason', () => {
    expect(reasonsAfterValue(item([redArchived]), red.id)).toEqual([])
    expect(reasonsAfterProduct(item([baseProduct]))).toEqual([])
    expect(reasonsAfterSupplier(product([bySupplier]))).toEqual([])
  })

  it('is every other reason', () => {
    expect(
      reasonsAfterValue(item([individually, baseProduct, redArchived, metalArchived]), red.id),
    ).toEqual([
      'Archivado individualmente',
      'Producto base archivado',
      'Otro valor de atributo archivado: Material Metal',
    ])
    expect(reasonsAfterProduct(item([baseProduct, redArchived]))).toEqual([
      'Valor de atributo archivado: Color Rojo',
    ])
    expect(
      reasonsAfterSupplier(
        product([bySupplier, { type: 'individually', label: 'Archivado individualmente' }]),
      ),
    ).toEqual(['Archivado individualmente'])
  })
})

describe('toEntityRow', () => {
  it('tells apart the same supplier archived in two categories', () => {
    const row = (id: number, name: string) =>
      toEntityRow({
        type: 'supplier',
        entity: {
          supplier: { id: 10, name: 'Vision Tec' },
          category: { id, name },
          archived_at: '2026-12-02T06:00:00.000000Z',
          affected_products_count: 0,
          affected_items_count: 0,
        },
      })

    expect(row(2, 'Armazones').key).not.toBe(row(3, 'Equipos').key)
    expect(row(3, 'Equipos')).toMatchObject({ name: 'Vision Tec', detail: 'Equipos' })
    expect(canRecoverManually(row(3, 'Equipos').reasons)).toBe(true)
  })
})
