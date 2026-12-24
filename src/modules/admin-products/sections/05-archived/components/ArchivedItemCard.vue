<script setup lang="ts">
import { formatDate } from '@/modules/core/utils/formatDate'

import type { ArchivedItem } from '../interfaces/Archive'
import { archivedItemName, itemBlockers } from '../utils/archive'
import ArchivedCard from './ArchivedCard.vue'

defineProps<{
  item: ArchivedItem
}>()

defineEmits<{
  recover: []
}>()
</script>

<template>
  <ArchivedCard
    :name="archivedItemName(item)"
    :reasons="item.reasons"
    :blockers="itemBlockers(item)"
    @recover="$emit('recover')"
  >
    <dl class="flex flex-wrap gap-x-6 gap-y-1 text-sm">
      <div class="flex gap-x-1.5">
        <dt>SKU:</dt>
        <dd class="break-all font-bold text-sky-800">{{ item.SKU }}</dd>
      </div>
      <div class="flex gap-x-1.5">
        <dt>Producto base:</dt>
        <dd class="font-bold text-sky-800">{{ item.product.name }}</dd>
      </div>
      <div class="flex gap-x-1.5">
        <dt>Archivado el:</dt>
        <dd class="font-bold text-sky-800">{{ formatDate(item.archived_at) }}</dd>
      </div>
    </dl>

    <p
      class="flex items-center justify-between gap-x-4 rounded-lg border border-sky-100 bg-white px-4 py-3 text-sm font-bold text-sky-800"
    >
      Estado del producto base
      <span
        class="rounded-full px-3 py-1 text-xs"
        :class="
          item.product.is_archived ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
        "
      >
        {{ item.product.is_archived ? 'Archivado' : 'Activo' }}
      </span>
    </p>
  </ArchivedCard>
</template>
