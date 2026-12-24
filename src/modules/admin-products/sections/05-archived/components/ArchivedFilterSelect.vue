<script setup lang="ts">
import { computed } from 'vue'

import type { FilterValue } from '../composables/useArchivedList'

/** Selector of the filter bar, shown as "Categoría: Todas". Null stands for no filter. */
const model = defineModel<FilterValue>({ required: true })

const props = withDefaults(
  defineProps<{
    label: string
    options: { value: string | number; label: string }[]
    allLabel?: string
    /** Adds a search box to the list, for long ones. */
    searchable?: boolean
  }>(),
  { allLabel: 'Todos' },
)

const allOptions = computed(() => [{ value: null, label: props.allLabel }, ...props.options])

const selectedLabel = computed(
  () => allOptions.value.find((option) => option.value === model.value)?.label ?? '…',
)
</script>

<template>
  <Select
    v-model="model"
    :options="allOptions"
    option-label="label"
    option-value="value"
    :filter="searchable"
    filter-placeholder="Buscar..."
    empty-filter-message="Sin resultados"
    :aria-label="`${label}: ${selectedLabel}`"
  >
    <template #value>
      <span class="block truncate">
        {{ label }}: <strong class="text-sky-800">{{ selectedLabel }}</strong>
      </span>
    </template>
  </Select>
</template>
