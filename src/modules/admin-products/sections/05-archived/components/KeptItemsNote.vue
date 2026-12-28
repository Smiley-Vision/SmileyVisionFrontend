<script setup lang="ts">
import { computed } from 'vue'

import ArchiveConfirmNote from '@/modules/admin-products/components/ArchiveConfirmNote.vue'
import { itemsLabel } from '@/modules/admin-products/utils/countLabel'

import type { ArchivedItem, ItemsRecoveryPreview } from '../interfaces/Archive'
import { archivedItemName } from '../utils/archive'

/** Items that a recovery would leave archived, and why: the first ones by name. */
const props = defineProps<{
  preview: ItemsRecoveryPreview | null
  /** What would keep an item archived. */
  reasonsOf: (item: ArchivedItem) => string[]
}>()

const items = computed(() => props.preview?.kept_items ?? [])
const unnamedCount = computed(() => (props.preview?.kept_items_count ?? 0) - items.value.length)
</script>

<template>
  <ArchiveConfirmNote v-if="items.length" tone="warning">
    <ul class="flex flex-col gap-y-1">
      <li v-for="item in items" :key="item.id">
        <strong>{{ archivedItemName(item) }}</strong> (SKU {{ item.SKU }}) seguirá archivado:
        {{ reasonsOf(item).join('; ') }}.
      </li>
      <li v-if="unnamedCount">Y {{ itemsLabel(unnamedCount) }} más.</li>
    </ul>
  </ArchiveConfirmNote>
</template>
