<script setup lang="ts">
import type { ArchivedItem } from '../interfaces/Archive'
import { archivedItemName } from '../utils/archive'
import RecoveryOutcomeTag from './RecoveryOutcomeTag.vue'

defineProps<{
  item: ArchivedItem
  /** The reasons it would still have after the recovery. */
  remainingReasons: string[]
}>()
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border border-sky-100 bg-white px-4 py-3"
  >
    <span class="flex min-w-0 flex-wrap items-baseline gap-x-3">
      <span class="text-sky-900">{{ archivedItemName(item) }}</span>
      <span class="break-all text-sm text-slate-500">SKU {{ item.SKU }}</span>
    </span>
    <RecoveryOutcomeTag :remaining-reasons="remainingReasons" />
  </div>
</template>
