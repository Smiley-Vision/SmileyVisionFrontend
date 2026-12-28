<script setup lang="ts">
import type { ArchiveReason } from '../interfaces/Archive'
import { reasonLabel } from '../utils/archive'

/** Why an entity is archived: one tag per reason, each kind with its own color. */
defineProps<{
  reasons: ArchiveReason[]
}>()

const REASON_CLASSES: Record<ArchiveReason['type'], string> = {
  individually: 'bg-amber-100 text-amber-800',
  supplier: 'bg-sky-100 text-sky-800',
  base_product: 'bg-red-100 text-red-700',
  variation_option: 'bg-violet-100 text-violet-800',
}
</script>

<template>
  <ul class="flex flex-wrap gap-2" aria-label="Motivos de archivado">
    <li
      v-for="reason in reasons"
      :key="reasonLabel(reason)"
      class="rounded-full px-3 py-1 text-xs font-bold"
      :class="REASON_CLASSES[reason.type]"
    >
      {{ reasonLabel(reason) }}
    </li>
  </ul>
</template>
