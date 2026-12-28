<script setup lang="ts">
import { formatDate } from '@/modules/core/utils/formatDate'

import type { ArchivedVariationOption } from '../interfaces/Archive'
import { getArchivedItemsService } from '../services/archiveService'
import { INDIVIDUALLY, archivedValueName, reasonsAfterValue } from '../utils/archive'
import AffectedItemRow from './AffectedItemRow.vue'
import AffectedList from './AffectedList.vue'
import ArchivedCard from './ArchivedCard.vue'

/** Archived attribute value; its items say what recovering it would do to them. */
defineProps<{
  option: ArchivedVariationOption
}>()

defineEmits<{
  recover: []
}>()
</script>

<template>
  <ArchivedCard
    :name="archivedValueName(option)"
    :category="option.category.name"
    :reasons="INDIVIDUALLY"
    :blockers="[]"
    @recover="$emit('recover')"
  >
    <dl class="flex flex-wrap gap-x-6 gap-y-1 text-sm">
      <div class="flex gap-x-1.5">
        <dt>Archivado el:</dt>
        <dd class="font-bold text-sky-800">{{ formatDate(option.archived_at) }}</dd>
      </div>
      <div class="flex gap-x-1.5">
        <dt>Ítems afectados:</dt>
        <dd class="font-bold text-sky-800">{{ option.affected_items_count }}</dd>
      </div>
    </dl>

    <AffectedList
      v-if="option.affected_items_count > 0"
      v-slot="{ entry }"
      :fetch-page="getArchivedItemsService"
      :params="{ variation_option_id: option.id }"
      noun="ítems"
    >
      <AffectedItemRow :item="entry" :remaining-reasons="reasonsAfterValue(entry, option.id)" />
    </AffectedList>
  </ArchivedCard>
</template>
