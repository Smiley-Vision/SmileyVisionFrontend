<script setup lang="ts">
/** Round "i" next to a section's title (`title-append` slot of AdminPage) that opens its help. */
defineProps<{
  /** Accessible name, e.g. "Ayuda sobre archivados". */
  label: string
}>()
</script>

<template>
  <button
    type="button"
    class="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-sky-600 text-sky-600 transition-colors hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
    :aria-label="label"
    title="Ayuda"
  >
    <i class="pi pi-info text-base font-bold" aria-hidden="true" />
  </button>
</template>
