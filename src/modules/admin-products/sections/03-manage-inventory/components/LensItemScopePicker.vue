<script setup lang="ts">
import Select from 'primevue/select'

import type { LensSelectionMode } from '../composables/useProductInventory'

interface LensOption {
  label: string
  value: number
}

/**
 * Chooses whether a lens stock change applies to the whole series or to one item of it, and in
 * the latter case which item (by sphere and cylinder).
 */
const props = defineProps<{
  mode: LensSelectionMode
  sphereOptions: LensOption[]
  cylinderOptions: LensOption[]
  selectedValues: { sphere: number; cylinder: number } | null
}>()

const emit = defineEmits<{
  'update:mode': [mode: LensSelectionMode]
  selectItem: [sphere: number, cylinder: number]
}>()

const modes: { value: LensSelectionMode; label: string }[] = [
  { value: 'series', label: 'Toda la serie' },
  { value: 'item', label: 'Ítem específico' },
]

function selectSphere(sphere: number) {
  emit('selectItem', sphere, props.selectedValues?.cylinder ?? 0)
}

function selectCylinder(cylinder: number) {
  emit('selectItem', props.selectedValues?.sphere ?? 0, cylinder)
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex gap-2">
      <button
        v-for="option in modes"
        :key="option.value"
        type="button"
        :class="[
          mode === option.value
            ? 'bg-sky-600 text-white'
            : 'border border-slate-300 text-slate-600 hover:border-sky-400',
          'rounded-lg px-3 py-1.5 text-sm font-semibold transition',
        ]"
        @click="emit('update:mode', option.value)"
      >
        {{ option.label }}
      </button>
    </div>

    <div v-if="mode === 'item'" class="flex flex-wrap gap-3">
      <div class="flex flex-col gap-1">
        <label class="text-xs font-semibold text-slate-500">Esfera</label>
        <Select
          :model-value="selectedValues?.sphere ?? null"
          :options="sphereOptions"
          option-label="label"
          option-value="value"
          class="w-28"
          @update:model-value="selectSphere"
        />
      </div>
      <div class="flex flex-col gap-1">
        <label class="text-xs font-semibold text-slate-500">Cilindro</label>
        <Select
          :model-value="selectedValues?.cylinder ?? null"
          :options="cylinderOptions"
          option-label="label"
          option-value="value"
          class="w-28"
          @update:model-value="selectCylinder"
        />
      </div>
    </div>
  </div>
</template>
