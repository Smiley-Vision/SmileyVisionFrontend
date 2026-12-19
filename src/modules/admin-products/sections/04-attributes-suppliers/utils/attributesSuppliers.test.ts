import { describe, expect, it } from 'vitest'

import { attributeTypeLabel } from './attributeType'
import { filterByName } from './filterByName'

describe('filterByName', () => {
  const items = [{ name: 'Plástico' }, { name: 'Metal' }, { name: 'H2O' }]

  it('keeps every item for an empty or blank query', () => {
    expect(filterByName(items, '')).toEqual(items)
    expect(filterByName(items, '   ')).toEqual(items)
  })

  it('ignores case and accents', () => {
    expect(filterByName(items, 'PLAST')).toEqual([{ name: 'Plástico' }])
    expect(filterByName(items, 'plástico')).toEqual([{ name: 'Plástico' }])
  })

  it('matches anywhere in the name', () => {
    expect(filterByName(items, '2o')).toEqual([{ name: 'H2O' }])
  })
})

describe('attributeTypeLabel', () => {
  it('names each value type', () => {
    expect(attributeTypeLabel('string')).toBe('Texto')
    expect(attributeTypeLabel('decimal')).toBe('Numérico')
  })
})
