<script setup lang="ts">
import { computed } from 'vue'

import type { ProductVariantData } from '@/modules/catalog/utils/productVariants'

const props = defineProps<{
  variantData: ProductVariantData
  selectedOptions: Record<string, string>
  isOptionAvailable: (variationName: string, optionValue: string) => boolean
}>()

const emit = defineEmits<{
  'select-option': [variationName: string, optionValue: string]
}>()

const hasIncompatibleOptions = computed(() =>
  props.variantData.variations.some((variation) =>
    variation.options.some((option) => !props.isOptionAvailable(variation.name, option)),
  ),
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div
      v-for="variation in variantData.variations"
      :key="variation.name"
      class="flex flex-col gap-3"
    >
      <div class="font-semibold text-sky-800">{{ variation.name }}:</div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="option in variation.options"
          :key="option"
          type="button"
          :aria-pressed="selectedOptions[variation.name] === option"
          :class="[
            selectedOptions[variation.name] === option
              ? 'border-sky-700 bg-sky-700 text-white'
              : isOptionAvailable(variation.name, option)
                ? 'border-slate-300 text-slate-600 hover:border-sky-500'
                : 'border-dashed border-slate-300 text-slate-500 hover:border-sky-500',
            'rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition',
          ]"
          @click="emit('select-option', variation.name, option)"
        >
          {{ option }}
        </button>
      </div>
    </div>

    <!-- `w-0 min-w-full`: fills the column without widening it, which would shift the whole page -->
    <p
      v-if="hasIncompatibleOptions"
      class="flex w-0 min-w-full items-start gap-2 text-sm text-slate-500"
    >
      <i class="pi pi-info-circle mt-0.5 text-sky-700" aria-hidden="true"></i>
      <span>
        Las opciones con borde punteado no existen en esta combinación: al elegirlas, se ajusta el
        resto de tu selección.
      </span>
    </p>
  </div>
</template>
