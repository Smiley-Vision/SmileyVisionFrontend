<script setup lang="ts">
import { nextTick, ref } from 'vue'

import { MAX_VALUE_LENGTH, type ValueRow } from '../utils/attributeValues'

/**
 * Editable list of values: one input per row with its trash button, and a dashed
 * "+ Nuevo valor" button. Enter on a row opens the next one.
 */
defineProps<{
  rows: ValueRow[]
  errors: Record<number, string>
  /** Numeric attributes: decimal keyboard on mobile and a numeric placeholder. */
  numeric?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  add: []
  remove: [key: number]
  update: [key: number, value: string]
}>()

const list = ref<HTMLElement | null>(null)

async function addRow() {
  emit('add')
  await nextTick()
  const inputs = list.value?.querySelectorAll('input')
  inputs?.[inputs.length - 1]?.focus()
}
</script>

<template>
  <div class="flex flex-col gap-y-3">
    <ul v-if="rows.length > 0" ref="list" class="flex flex-col gap-y-3">
      <li v-for="(row, index) in rows" :key="row.key" class="flex flex-col gap-y-1">
        <div class="relative">
          <InputText
            :model-value="row.value"
            :placeholder="numeric ? 'Ej. 18' : 'Escriba un valor'"
            :aria-label="`Valor ${index + 1}`"
            :inputmode="numeric ? 'decimal' : 'text'"
            :maxlength="MAX_VALUE_LENGTH"
            :invalid="!!errors[row.key]"
            :disabled="disabled"
            class="!pr-14"
            fluid
            @update:model-value="emit('update', row.key, $event ?? '')"
            @keydown.enter.prevent="addRow"
          />
          <button
            type="button"
            class="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors hover:bg-red-100 disabled:opacity-50"
            :aria-label="`Quitar valor ${index + 1}`"
            title="Quitar"
            :disabled="disabled"
            @click="emit('remove', row.key)"
          >
            <i class="pi pi-trash" aria-hidden="true" />
          </button>
        </div>
        <Message v-if="errors[row.key]" severity="error" size="small" variant="simple">
          {{ errors[row.key] }}
        </Message>
      </li>
    </ul>

    <button
      type="button"
      class="rounded-xl border border-dashed border-slate-300 py-3 font-bold text-sky-700 transition-colors hover:border-sky-400 hover:bg-sky-50 disabled:opacity-50"
      :disabled="disabled"
      @click="addRow"
    >
      + Nuevo valor
    </button>
  </div>
</template>
