<script setup lang="ts" generic="T extends { id: number; name: string }">
import { computed, ref, watch } from 'vue'

import { filterByName } from '../utils/filterByName'

/** Rows shown before "Ver los N ..." while the search is empty. */
const COLLAPSED_ROWS = 5

/**
 * One box of the section (Atributos or Proveedores): header with its "Nuevo" button, a search
 * that filters by name, and clickable rows. Long lists collapse to the first rows; a search
 * always shows every match.
 */
const props = defineProps<{
  title: string
  items: T[]
  newLabel: string
  searchPlaceholder: string
  /** Plural noun for the "Ver los N ..." link, e.g. "proveedores". */
  itemsNoun: string
  emptyText: string
  /** Text at the right of each row, e.g. "12 valores". */
  detailOf: (item: T) => string
  loading?: boolean
}>()

const emit = defineEmits<{
  select: [item: T]
  create: []
}>()

const query = ref('')
const isExpanded = ref(false)

const filteredItems = computed(() => filterByName(props.items, query.value))
const isSearching = computed(() => query.value.trim() !== '')
const canCollapse = computed(() => !isSearching.value && props.items.length > COLLAPSED_ROWS)
const visibleItems = computed(() =>
  canCollapse.value && !isExpanded.value
    ? filteredItems.value.slice(0, COLLAPSED_ROWS)
    : filteredItems.value,
)

// Another category's list: start over.
watch(
  () => props.items,
  () => {
    query.value = ''
    isExpanded.value = false
  },
)
</script>

<template>
  <section
    class="flex flex-col rounded-2xl border border-sky-100 bg-white shadow-sm"
    :aria-label="title"
  >
    <header
      class="flex flex-wrap items-center justify-between gap-4 border-b border-sky-100 px-6 py-5"
    >
      <h2 class="text-xl font-bold text-sky-800 lg:text-2xl">
        {{ title }}
        <span v-if="!loading" class="font-normal text-slate-500">({{ items.length }})</span>
      </h2>
      <Button :label="`+ ${newLabel}`" class="!font-bold" @click="emit('create')" />
    </header>

    <div class="flex flex-1 flex-col pb-2">
      <div class="px-6 pb-2 pt-5">
        <IconField>
          <InputIcon class="pi pi-search" />
          <InputText
            v-model="query"
            :placeholder="searchPlaceholder"
            :aria-label="searchPlaceholder"
            :disabled="loading"
            fluid
          />
        </IconField>
      </div>

      <div v-if="loading" class="flex flex-col gap-y-3 px-6 py-4">
        <Skeleton v-for="n in 4" :key="n" height="2.5rem" border-radius="0.5rem" />
      </div>

      <p v-else-if="items.length === 0" class="px-6 py-8 text-center italic text-slate-500">
        {{ emptyText }}
      </p>

      <p v-else-if="filteredItems.length === 0" class="px-6 py-8 text-center text-slate-500">
        Ningún resultado para «{{ query.trim() }}».
      </p>

      <template v-else>
        <ul class="divide-y divide-sky-100">
          <li v-for="item in visibleItems" :key="item.id">
            <button
              type="button"
              class="group flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-sky-50 focus-visible:bg-sky-50 focus-visible:outline-none"
              @click="emit('select', item)"
            >
              <span class="truncate text-lg font-bold text-sky-800">{{ item.name }}</span>
              <span class="flex shrink-0 items-center gap-x-3 text-slate-500">
                {{ detailOf(item) }}
                <i
                  class="pi pi-chevron-right text-xs transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          </li>
        </ul>

        <button
          v-if="canCollapse"
          type="button"
          class="mx-6 mt-2 self-start border-t border-transparent py-2 text-sm font-bold text-sky-700 hover:underline"
          :aria-expanded="isExpanded"
          @click="isExpanded = !isExpanded"
        >
          {{ isExpanded ? 'Ver menos' : `Ver los ${items.length} ${itemsNoun}` }}
        </button>
      </template>
    </div>
  </section>
</template>
