<script setup lang="ts">
import { computed } from 'vue'

import { CATEGORY_DOT_CLASSES, type CategoryOption } from '../utils/categoryDots'

/** Category selector with the same color dots as the section's tabs. */
const model = defineModel<number | null>({ required: true })

const props = defineProps<{
  options: CategoryOption[]
  /** Id of the visible label (a <label for> doesn't name PrimeVue's combobox). */
  labelledBy?: string
  disabled?: boolean
  invalid?: boolean
}>()

const selected = computed(() => props.options.find((option) => option.id === model.value))
</script>

<template>
  <Select
    v-model="model"
    :options="options"
    option-label="name"
    option-value="id"
    :aria-labelledby="labelledBy"
    :disabled="disabled"
    :invalid="invalid"
    placeholder="Seleccione una categoría"
    fluid
  >
    <template #value="{ placeholder }">
      <span v-if="selected" class="flex items-center gap-x-2.5">
        <span
          class="size-2.5 shrink-0 rounded-full"
          :class="CATEGORY_DOT_CLASSES[selected.slug]"
          aria-hidden="true"
        />
        {{ selected.name }}
      </span>
      <span v-else>{{ placeholder }}</span>
    </template>
    <template #option="{ option }">
      <span class="flex items-center gap-x-2.5">
        <span
          class="size-2.5 shrink-0 rounded-full"
          :class="CATEGORY_DOT_CLASSES[(option as CategoryOption).slug]"
          aria-hidden="true"
        />
        {{ (option as CategoryOption).name }}
      </span>
    </template>
  </Select>
</template>
