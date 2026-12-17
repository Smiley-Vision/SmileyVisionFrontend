import { computed, reactive, ref, watch } from 'vue'
import type { Ref } from 'vue'

import type { Variation, VariationOption } from '@/modules/admin-products/interfaces/Variation'

import { frameVariantRowSchema } from '../schemas/frameVariantRowSchema'

export interface FrameVariantCombination {
  /** Identifies the combination by its option ids, so its row survives changes in the others. */
  key: string
  options: VariationOption[]
  sku: string
}

export interface FrameVariantRowState {
  price: number
  image: File | null
  previewUrl: string | null
}

/** What `CreateFrameItemFields` exposes to the form that submits it. */
export interface FrameFieldsHandle {
  combinations: FrameVariantCombination[]
  rows: Record<string, FrameVariantRowState>
  validateRows: () => string[]
}

function buildFrameSku(prefix: string, index: number): string {
  return `${prefix.trim().toUpperCase()}-${index + 1}`
}

/**
 * The frame items to create: every combination of the selected attribute values, minus the ones
 * the admin removed. SKUs are numbered over the remaining items, so they have no gaps.
 */
export function useFrameVariants(
  variations: Ref<Variation[]>,
  selectedOptionIds: Ref<Record<number, number[]>>,
  skuPrefix: Ref<string>,
) {
  const rows = reactive<Record<string, FrameVariantRowState>>({})
  const removedKeys = ref<Set<string>>(new Set())

  const proposals = computed(() => {
    if (variations.value.length === 0) return []

    const optionSets = variations.value.reduce<VariationOption[][]>(
      (partials, variation) => {
        const selected = variation.variation_options.filter((option) =>
          selectedOptionIds.value[variation.id]?.includes(option.id),
        )

        return partials.flatMap((partial) => selected.map((option) => [...partial, option]))
      },
      [[]],
    )

    return optionSets.map((options) => ({
      key: options.map((option) => option.id).join('-'),
      options,
    }))
  })

  const combinations = computed<FrameVariantCombination[]>(() =>
    proposals.value
      .filter(({ key }) => !removedKeys.value.has(key))
      .map((proposal, index) => ({ ...proposal, sku: buildFrameSku(skuPrefix.value, index) })),
  )

  const removedCount = computed(() => proposals.value.length - combinations.value.length)

  function revokeRowPreview(row?: FrameVariantRowState) {
    if (row?.previewUrl) URL.revokeObjectURL(row.previewUrl)
  }

  watch(
    proposals,
    (newProposals) => {
      const validKeys = new Set(newProposals.map(({ key }) => key))

      Object.keys(rows).forEach((key) => {
        if (!validKeys.has(key)) {
          revokeRowPreview(rows[key])
          delete rows[key]
        }
      })

      removedKeys.value = new Set([...removedKeys.value].filter((key) => validKeys.has(key)))

      newProposals.forEach(({ key }) => {
        if (!rows[key]) {
          rows[key] = { price: 0, image: null, previewUrl: null }
        }
      })
    },
    { immediate: true },
  )

  function removeCombination(key: string) {
    if (combinations.value.length <= 1) return

    removedKeys.value = new Set([...removedKeys.value, key])
  }

  function restoreCombinations() {
    removedKeys.value = new Set()
  }

  function setVariantImage(key: string, file: File) {
    const row = rows[key]

    if (!row) return

    revokeRowPreview(row)
    row.image = file
    row.previewUrl = URL.createObjectURL(file)
  }

  function clearVariantImage(key: string) {
    const row = rows[key]

    if (!row) return

    revokeRowPreview(row)
    row.image = null
    row.previewUrl = null
  }

  function validateRows(): string[] {
    if (combinations.value.length === 0) {
      return ['Debe haber, al menos, una variante a crear.']
    }

    return combinations.value
      .filter(({ key }) => !frameVariantRowSchema.safeParse(rows[key]).success)
      .map(({ sku }) => `Variante ${sku}: revisa el precio capturado.`)
  }

  return {
    proposals,
    combinations,
    removedCount,
    rows,
    removeCombination,
    restoreCombinations,
    setVariantImage,
    clearVariantImage,
    validateRows,
  }
}
