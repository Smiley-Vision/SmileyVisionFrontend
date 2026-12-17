import { describe, expect, it } from 'vitest'

import {
  type FrameVariantData,
  buildFrameVariantData,
  findDefaultFrameItem,
  findFrameItemWithOption,
} from './frameVariants'

const NAMES = ['Color', 'Material', 'Talla']

/** Each item is its options, in the order of `NAMES`; ids are the positions. */
function buildData(items: string[][], stock: number[] = []): FrameVariantData {
  return buildFrameVariantData(
    items.map((_, id) => ({
      id,
      product_id: 1,
      image_path: '',
      SKU: `ARM-${id + 1}`,
      price: 1,
      stock: stock[id] ?? 1,
    })),
    new Map(
      items.map((options, id) => [
        id,
        options.map((value, index) => ({ variation: NAMES[index], value })),
      ]),
    ),
  )
}

function choose(data: FrameVariantData, fromId: number, name: string, value: string) {
  return findFrameItemWithOption(data, data.items[fromId].configByVariation, name, value)!.item.id
}

describe('findDefaultFrameItem', () => {
  it('opens on an item in stock, or on the first one when there is none', () => {
    const items = [
      ['Blanco', 'Plástico'],
      ['Negro', 'Metal'],
    ]

    expect(findDefaultFrameItem(buildData(items, [0, 3]))?.item.id).toBe(1)
    expect(findDefaultFrameItem(buildData(items, [0, 0]))?.item.id).toBe(0)
    expect(findDefaultFrameItem(buildData([]))).toBeNull()
  })
})

describe('findFrameItemWithOption', () => {
  it('only changes the chosen option when that combination exists', () => {
    const data = buildData([
      ['Blanco', 'Metal'],
      ['Negro', 'Plástico'],
      ['Negro', 'Metal'],
    ])

    expect(choose(data, 0, 'Color', 'Negro')).toBe(2)
  })

  it('switches to an existing item when the combination does not exist', () => {
    const data = buildData([
      ['Blanco', 'Metal'],
      ['Negro', 'Plástico'],
    ])

    expect(choose(data, 0, 'Color', 'Negro')).toBe(1)
    expect(choose(data, 0, 'Material', 'Plástico')).toBe(1)
  })

  it('prefers items in stock among equally close ones', () => {
    const data = buildData(
      [
        ['Blanco', 'Metal'],
        ['Negro', 'Plástico'],
        ['Negro', 'Acetato'],
      ],
      [1, 0, 1],
    )

    expect(choose(data, 0, 'Color', 'Negro')).toBe(2)
  })

  it('reaches every item from any other, for every subset of 2x2x2 combinations', () => {
    const all = ['A', 'B'].flatMap((a) =>
      ['C', 'D'].flatMap((b) => ['E', 'F'].map((c) => [a, b, c])),
    )

    for (let mask = 1; mask < 2 ** all.length; mask += 1) {
      const items = all.filter((_, index) => mask & (1 << index))
      const data = buildData(
        items,
        items.map((_, index) => index % 2),
      )

      items.forEach((_, from) =>
        items.forEach((options, target) => {
          const reached = options.reduce(
            (current, value, index) => choose(data, current, NAMES[index], value),
            from,
          )

          expect(reached).toBe(target)
        }),
      )
    }
  })
})
