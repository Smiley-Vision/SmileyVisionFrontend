import { describe, expect, it } from 'vitest'

import { findClosestLensItem } from './lensSeries'

const items = ['S000-C000', 'S000-CN025', 'SN100-CN075', 'SN100-CN150'].map((measures, id) => ({
  id,
  product_id: 1,
  image_path: '',
  SKU: `CONV-1-${measures}`,
  price: 1,
  stock: 1,
}))

describe('findClosestLensItem', () => {
  it('finds the exact combination', () => {
    expect(findClosestLensItem(items, { sphere: 0, cylinder: -0.25 }, 'cylinder')?.id).toBe(1)
  })

  it('keeps the measure just picked when the combination does not exist', () => {
    expect(findClosestLensItem(items, { sphere: -1, cylinder: 0 }, 'sphere')?.id).toBe(2)
    expect(findClosestLensItem(items, { sphere: 0, cylinder: -1.5 }, 'cylinder')?.id).toBe(3)
  })

  it('finds nothing when no item has the measure', () => {
    expect(findClosestLensItem(items, { sphere: 2, cylinder: 0 }, 'sphere')).toBeNull()
  })
})
