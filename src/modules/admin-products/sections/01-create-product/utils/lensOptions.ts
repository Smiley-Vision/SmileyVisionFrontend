import type { Variation } from '@/modules/admin-products/interfaces/Variation'

const STEP_CENTS = 25

function buildRange(startCents: number, endCents: number): number[] {
  const step = startCents <= endCents ? STEP_CENTS : -STEP_CENTS
  const values: number[] = []

  for (let cents = startCents; step > 0 ? cents <= endCents : cents >= endCents; cents += step) {
    values.push(Number((cents / 100).toFixed(2)))
  }

  return values
}

const sphereOptions = buildRange(-600, 600)
const cylinderOptions = buildRange(0, -600)

export interface LensMeasures {
  spheres: number[]
  cylinders: number[]
}

/**
 * Measures the series can start or end with: all of them, except the ones that the category's
 * attributes (once loaded) don't offer because they are archived.
 */
export function getLensMeasures(variations: Variation[]): LensMeasures {
  function offered(name: string, measures: number[]) {
    const variation = variations.find((candidate) => candidate.name.trim().toLowerCase() === name)
    if (!variation) return measures

    const active = new Set(variation.variation_options.map((option) => Number(option.value)))
    return measures.filter((measure) => active.has(measure))
  }

  return {
    spheres: offered('esfera', sphereOptions),
    cylinders: offered('cilindro', cylinderOptions),
  }
}
