<script setup lang="ts">
import type { SupplierMode } from '../composables/useNewSupplierForm'

/**
 * Segmented "Nuevo | Existente" switch of the supplier form: a white pill slides under the
 * chosen side. Behaves as a radio group (arrow keys move between the two).
 */
const mode = defineModel<SupplierMode>({ required: true })

const OPTIONS: { value: SupplierMode; label: string; icon: string }[] = [
  { value: 'new', label: 'Nuevo', icon: 'pi pi-plus' },
  { value: 'existing', label: 'Existente', icon: 'pi pi-list' },
]

function choose(value: SupplierMode, event?: KeyboardEvent) {
  mode.value = value
  const group = (event?.currentTarget as HTMLElement | undefined)?.parentElement
  group?.querySelector<HTMLElement>(`[data-mode="${value}"]`)?.focus()
}

function onArrow(event: KeyboardEvent) {
  choose(mode.value === 'new' ? 'existing' : 'new', event)
}
</script>

<template>
  <div
    role="radiogroup"
    aria-label="Tipo de proveedor"
    class="relative grid grid-cols-2 rounded-xl bg-slate-100 p-1"
  >
    <span
      class="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow-sm ring-1 ring-slate-200/70 transition-transform duration-200 ease-out"
      :class="{ 'translate-x-full': mode === 'existing' }"
      aria-hidden="true"
    />
    <button
      v-for="option in OPTIONS"
      :key="option.value"
      type="button"
      role="radio"
      :data-mode="option.value"
      :aria-checked="mode === option.value"
      :tabindex="mode === option.value ? 0 : -1"
      class="relative flex items-center justify-center gap-x-2 rounded-lg py-2.5 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
      :class="mode === option.value ? 'text-sky-800' : 'text-slate-500 hover:text-slate-700'"
      @click="mode = option.value"
      @keydown.left.prevent="onArrow"
      @keydown.right.prevent="onArrow"
    >
      <i :class="option.icon" class="text-sm" aria-hidden="true" />
      {{ option.label }}
    </button>
  </div>
</template>
