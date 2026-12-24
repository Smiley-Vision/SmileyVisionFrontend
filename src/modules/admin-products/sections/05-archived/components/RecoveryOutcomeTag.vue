<script setup lang="ts">
/** What would happen to an affected entity if its origin were recovered. */
defineProps<{
  /** The reasons it would still have; none if it comes back. */
  remainingReasons: string[]
}>()
</script>

<template>
  <span
    class="rounded-2xl px-3 py-1 text-xs font-bold"
    :class="
      remainingReasons.length ? 'bg-slate-100 text-slate-600' : 'bg-emerald-100 text-emerald-800'
    "
  >
    {{
      remainingReasons.length
        ? `Seguirá archivado · ${remainingReasons.join(', ')}`
        : 'Se recuperará'
    }}
  </span>
</template>
