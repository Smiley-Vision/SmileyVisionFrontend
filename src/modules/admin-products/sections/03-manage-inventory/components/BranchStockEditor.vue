<script setup lang="ts">
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import { computed } from 'vue'

import type { BranchOffice } from '../interfaces/BranchOffice'

/**
 * Branch office picker, current stock there, and the new stock to save. Must sit inside the
 * `<form>` that handles the submit: its button is the form's submit button.
 */
const props = defineProps<{
  branchOffices: BranchOffice[]
  selectedOfficeId: number | null
  selectedOfficeName: string
  initialStock: number
  stockScopeLabel: string
  selectedItemTotalStock: number
  stockDelta: number
  isSubmitting: boolean
  isStockModified: boolean
}>()

defineEmits<{
  selectOffice: [officeId: number]
}>()

const stock = defineModel<number>('stock', { required: true })

const deltaClass = computed(() => {
  if (props.stockDelta > 0) return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  if (props.stockDelta < 0) return 'border-amber-200 bg-amber-50 text-amber-700'

  return 'border-slate-200 bg-slate-50 text-slate-600'
})

const deltaMessage = computed(() =>
  props.stockDelta === 0
    ? 'Sin cambios pendientes.'
    : `Cambio pendiente: ${props.stockDelta > 0 ? '+' : ''}${props.stockDelta} unidades.`,
)

const canSubmit = computed(() => !props.isSubmitting && props.isStockModified)
</script>

<template>
  <div>
    <label for="office" class="mb-2 block font-semibold text-sky-800">Sucursal</label>
    <Select
      id="office"
      :model-value="selectedOfficeId"
      :options="branchOffices"
      option-label="name"
      option-value="id"
      fluid
      @update:model-value="$emit('selectOffice', $event)"
    />
  </div>

  <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
    <div class="text-sm font-semibold text-slate-500">Stock actual en {{ selectedOfficeName }}</div>
    <div class="mt-1 text-3xl font-bold text-sky-800">{{ initialStock }}</div>
    <div class="mt-1 text-sm font-medium text-slate-500">
      {{ stockScopeLabel }}: {{ selectedItemTotalStock }}
    </div>
  </div>

  <div>
    <label for="stock" class="mb-2 block font-semibold text-sky-800">Nuevo stock</label>
    <InputNumber
      id="stock"
      v-model="stock"
      show-buttons
      button-layout="horizontal"
      :min="0"
      :step="1"
      fluid
    >
      <template #incrementbuttonicon>
        <i class="pi pi-plus" />
      </template>
      <template #decrementbuttonicon>
        <i class="pi pi-minus" />
      </template>
    </InputNumber>
  </div>

  <div :class="[deltaClass, 'rounded-xl border p-4 text-sm font-semibold']">
    {{ deltaMessage }}
  </div>

  <button
    type="submit"
    :disabled="!canSubmit"
    :class="[
      canSubmit ? 'bg-sky-600 hover:bg-sky-700' : 'bg-slate-400',
      'rounded-xl px-8 py-3 font-semibold text-white transition',
    ]"
  >
    {{ isSubmitting ? 'Guardando...' : 'Guardar disponibilidad' }}
  </button>
</template>
