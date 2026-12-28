<script setup lang="ts">
import Message from 'primevue/message'

import type { LensSeriesRow } from '../composables/useLensSeries'
import type { LensMeasures } from '../utils/lensOptions'
import CreateLensSeriesFields from './CreateLensSeriesFields.vue'

/** The editable list of lens series of a new "mica" product, plus overlap warnings. */
defineProps<{
  series: LensSeriesRow[]
  measures: LensMeasures
  rowErrors: string[][]
  overlapWarnings: string[]
  baseImagePreviewUrl: string | null
}>()

defineEmits<{
  add: []
  remove: [index: number]
  selectImage: [index: number, file: File]
  clearImage: [index: number]
}>()
</script>

<template>
  <section class="flex flex-col gap-5">
    <CreateLensSeriesFields
      v-for="(row, index) in series"
      :key="row.id"
      :series="row"
      :measures="measures"
      :label="`Serie ${index + 1}`"
      :errors="rowErrors[index]"
      :base-image-preview-url="baseImagePreviewUrl"
      :removable="series.length > 1"
      @remove="$emit('remove', index)"
      @select-image="(file) => $emit('selectImage', index, file)"
      @clear-image="$emit('clearImage', index)"
    />

    <button
      type="button"
      class="rounded-xl border border-dashed border-sky-300 bg-sky-50 px-5 py-3 text-sm font-bold text-sky-700 transition hover:bg-sky-100"
      @click="$emit('add')"
    >
      Añadir serie
    </button>

    <Message v-for="warning in overlapWarnings" :key="warning" severity="warn" size="small">{{
      warning
    }}</Message>
  </section>
</template>
