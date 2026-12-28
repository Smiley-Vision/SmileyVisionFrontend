import { describe, expect, it } from 'vitest'

import type { Variation } from '@/modules/admin-products/interfaces/Variation'

import { getLensMeasures } from './lensOptions'

function variation(name: string, values: string[]): Variation {
  return {
    id: 1,
    category_id: 1,
    name,
    value_type: 'decimal',
    variation_options: values.map((value, id) => ({ id, value })),
  }
}

describe('getLensMeasures', () => {
  it('offers every measure until the attributes are loaded', () => {
    const { spheres, cylinders } = getLensMeasures([])

    expect(spheres).toHaveLength(49)
    expect(cylinders).toHaveLength(25)
  })

  it('leaves out the measures that are not active', () => {
    const { spheres, cylinders } = getLensMeasures([
      variation('Esfera', ['-0.25', '0.00', '+0.50']),
      variation('Cilindro', ['0.00', '-0.50']),
    ])

    expect(spheres).toEqual([-0.25, 0, 0.5])
    expect(cylinders).toEqual([0, -0.5])
  })
})
