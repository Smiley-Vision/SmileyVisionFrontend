<script lang="ts">
export interface SectionTab<K extends string = string> {
  key: K
  label: string
  count?: number
  /** Marks the tab with a dot. */
  hasUnsavedChanges?: boolean
}
</script>

<script setup lang="ts" generic="K extends string">
/**
 * Tabs of a view. The view keeps the active one, usually in the URL, renders its
 * panel and names the list with `aria-label`.
 */
defineProps<{
  tabs: SectionTab<K>[]
  active: K
}>()

const emit = defineEmits<{
  select: [key: K]
}>()
</script>

<template>
  <div role="tablist" class="flex gap-x-2 overflow-x-auto border-b-2 border-slate-200">
    <button
      v-for="tab in tabs"
      :key="tab.key"
      type="button"
      role="tab"
      :aria-selected="tab.key === active"
      class="-mb-0.5 flex shrink-0 items-center gap-x-2 border-b-[3px] px-2 py-3 text-base font-bold transition-colors sm:gap-x-3 sm:px-5 sm:text-lg"
      :class="
        tab.key === active
          ? 'border-sky-600 text-sky-800'
          : 'border-transparent text-slate-500 hover:text-sky-700'
      "
      @click="tab.key !== active && emit('select', tab.key)"
    >
      {{ tab.label }}
      <span
        v-if="tab.count !== undefined"
        class="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm font-semibold text-slate-600"
      >
        {{ tab.count }}
      </span>
      <span
        v-if="tab.hasUnsavedChanges"
        class="size-2 rounded-full bg-amber-500"
        title="Cambios sin guardar"
      >
        <span class="sr-only">(cambios sin guardar)</span>
      </span>
    </button>
  </div>
</template>
