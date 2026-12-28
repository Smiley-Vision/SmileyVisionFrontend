<script setup lang="ts" generic="T extends { id: number }">
import { useAffectedList } from '../composables/useAffectedList'
import type { ArchiveListParams, PaginatedResponse } from '../services/archiveService'

/** First entries of what an archived entity affects, with "Ver los N ..." for the rest. */
const props = defineProps<{
  fetchPage: (params: ArchiveListParams) => Promise<PaginatedResponse<T>>
  /** Which entries; read once, when the list is created. */
  params: ArchiveListParams
  /** Plural noun of the entries, e.g. "ítems". */
  noun: string
}>()

defineSlots<{
  default(props: { entry: T }): unknown
}>()

const { entries, total, isLoading, hasError, hasMore, loadAll, retry } = useAffectedList(
  props.fetchPage,
  props.params,
)
</script>

<template>
  <div class="flex flex-col gap-y-2" :aria-busy="isLoading">
    <ul v-if="entries.length" class="flex flex-col gap-y-2">
      <li v-for="entry in entries" :key="entry.id">
        <slot :entry="entry" />
      </li>
    </ul>

    <Skeleton v-if="isLoading" height="2.75rem" border-radius="0.5rem" />
    <p v-else-if="hasError" class="text-sm text-red-700">
      No se pudieron cargar los {{ noun }}.
      <button type="button" class="font-bold underline" @click="retry">Reintentar</button>
    </p>
    <button
      v-else-if="hasMore"
      type="button"
      class="self-start text-sm font-bold text-sky-700 hover:underline"
      @click="loadAll"
    >
      Ver los {{ total }} {{ noun }}
    </button>
  </div>
</template>
