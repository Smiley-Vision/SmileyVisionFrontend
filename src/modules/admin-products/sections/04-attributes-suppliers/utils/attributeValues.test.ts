import { describe, expect, it } from 'vitest'

import {
  type ValueRow,
  createValueRow,
  filledRows,
  isNumericValue,
  mapServerValueErrors,
  validateValueRows,
  valueComparisonKey,
} from './attributeValues'

const rowsOf = (...values: string[]): ValueRow[] => values.map((value) => createValueRow(value))

describe('isNumericValue', () => {
  it('takes integers and decimals with an optional sign', () => {
    for (const value of ['18', '-0.25', '+2', ' 0.50 ']) expect(isNumericValue(value)).toBe(true)
  })

  it('refuses text, exponents and loose points', () => {
    for (const value of ['ancho', '1e3', '.5', '5.', '1,5', '']) {
      expect(isNumericValue(value)).toBe(false)
    }
  })
})

describe('valueComparisonKey', () => {
  it('compares numbers by value', () => {
    expect(valueComparisonKey('+0.50', 'decimal')).toBe(valueComparisonKey('0.5', 'decimal'))
    expect(valueComparisonKey('-0', 'decimal')).toBe(valueComparisonKey('0.00', 'decimal'))
  })

  it('compares text ignoring case and surrounding spaces', () => {
    expect(valueComparisonKey(' Mate ', 'string')).toBe(valueComparisonKey('mate', 'string'))
  })
})

describe('validateValueRows', () => {
  it('ignores blank rows', () => {
    const rows = rowsOf('Rojo', '   ', '')
    expect(filledRows(rows)).toHaveLength(1)
    expect(validateValueRows(rows, 'string')).toEqual({})
  })

  it('flags values that are not numbers in a numeric attribute', () => {
    const rows = rowsOf('18', 'diecinueve')
    expect(validateValueRows(rows, 'decimal')).toEqual({
      [rows[1].key]: 'El valor "diecinueve" no es numérico.',
    })
  })

  it('flags repeated values, but only the repetition', () => {
    const rows = rowsOf('18', '18.0', 'Mate')
    expect(validateValueRows(rows, 'decimal')).toEqual({
      [rows[1].key]: 'El valor "18.0" está repetido.',
      [rows[2].key]: 'El valor "Mate" no es numérico.',
    })
  })

  it('flags values the attribute already has', () => {
    const rows = rowsOf('Rojo', 'NEGRO')
    expect(validateValueRows(rows, 'string', ['Negro'])).toEqual({
      [rows[1].key]: 'El valor "NEGRO" ya existe para el atributo.',
    })
  })
})

describe('mapServerValueErrors', () => {
  it('maps values.<n> to the n-th submitted row', () => {
    const submitted = rowsOf('a', 'b')
    expect(
      mapServerValueErrors({ 'values.1': ['repetido'], values: ['vacío'] }, submitted),
    ).toEqual({ rows: { [submitted[1].key]: 'repetido' }, list: 'vacío' })
  })
})
