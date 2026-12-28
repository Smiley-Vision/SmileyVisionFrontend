<script setup lang="ts" generic="T">
import type { PageState } from 'primevue/paginator'
import { computed } from 'vue'

import type { PaginationMeta } from '../services/archiveService'

/**
 * Filter bar, results and pagination shared by the archived lists. Each list sets its own
 * selectors (`filters` slot) and card (default slot), or replaces the whole list of cards
 * (`list` slot).
 */
const props = withDefaults(
  defineProps<{
    entries: T[]
    keyOf: (entry: T) => string | number
    pagination: PaginationMeta | null
    isLoading: boolean
    hasError: boolean
    search: string
    searchPlaceholder: string
    hasFilters: boolean
    /** What the list holds, for its results count: ["ítem archivado", "ítems archivados"]. */
    noun: [singular: string, plural: string]
    emptyText?: string
  }>(),
  { emptyText: 'No hay elementos archivados' },
)

const emit = defineEmits<{
  search: [value: string]
  clear: []
  page: [page: number]
  retry: []
}>()

defineSlots<{
  filters(): unknown
  default?(props: { entry: T }): unknown
  list?(props: { entries: T[] }): unknown
}>()

const resultsLabel = computed(() => {
  const total = props.pagination?.total ?? 0
  return `${total} ${props.noun[total === 1 ? 0 : 1]}`
})

const first = computed(() =>
  props.pagination ? (props.pagination.current_page - 1) * props.pagination.per_page : 0,
)
</script>

<template>
  <div class="flex flex-col gap-y-5">
    <!-- Filters -->
    <div
      role="search"
      class="flex flex-col gap-3 rounded-2xl border border-sky-100 bg-sky-50/60 p-4"
    >
      <IconField>
        <InputIcon class="pi pi-search" />
        <InputText
          :model-value="search"
          :placeholder="searchPlaceholder"
          :aria-label="searchPlaceholder"
          maxlength="100"
          fluid
          @update:model-value="emit('search', $event ?? '')"
        />
      </IconField>
      <div
        class="flex flex-col gap-3 md:flex-row md:[&>.p-select]:min-w-0 md:[&>.p-select]:flex-1 md:[&>.p-select]:basis-0"
      >
        <slot name="filters" />
        <Button
          label="Limpiar"
          variant="text"
          :disabled="!hasFilters && !search"
          @click="emit('clear')"
        />
      </div>
    </div>

    <!-- First load -->
    <div v-if="isLoading && !entries.length" class="flex flex-col gap-y-3" aria-busy="true">
      <Skeleton v-for="n in 4" :key="n" height="4.25rem" border-radius="1rem" />
    </div>

    <div
      v-else-if="hasError"
      class="flex flex-col items-center gap-y-4 rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center"
    >
      <p class="text-lg font-semibold text-red-700">No se pudieron cargar los archivados.</p>
      <Button label="Reintentar" icon="pi pi-refresh" severity="secondary" @click="emit('retry')" />
    </div>

    <div v-else-if="!entries.length" class="flex flex-col items-center gap-y-3 py-20 text-center">
      <div class="flex size-20 items-center justify-center rounded-full bg-sky-50 text-sky-500">
        <i class="pi pi-inbox" style="font-size: 2.5rem" aria-hidden="true" />
      </div>
      <p class="text-2xl font-semibold text-sky-800">{{ emptyText }}</p>
      <p v-if="hasFilters" class="text-slate-500">Pruebe con otra búsqueda u otros filtros.</p>
    </div>

    <!-- The previous results stay, dimmed, while the next ones load -->
    <div
      v-else
      class="flex flex-col gap-y-4 transition-opacity"
      :class="{ 'opacity-50': isLoading }"
      :aria-busy="isLoading"
    >
      <p class="text-sm font-semibold text-slate-500" aria-live="polite">{{ resultsLabel }}</p>

      <slot name="list" :entries="entries">
        <ul class="flex flex-col gap-y-3">
          <li v-for="entry in entries" :key="keyOf(entry)">
            <slot :entry="entry" />
          </li>
        </ul>
      </slot>

      <Paginator
        v-if="pagination && pagination.last_page > 1"
        :rows="pagination.per_page"
        :total-records="pagination.total"
        :first="first"
        @page="(event: PageState) => emit('page', event.page + 1)"
      />
    </div>
  </div>
</template>
