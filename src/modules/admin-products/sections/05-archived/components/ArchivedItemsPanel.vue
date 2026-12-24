<script setup lang="ts">
import { shallowRef } from 'vue'

import { parseId, parseOneOf, useArchivedList } from '../composables/useArchivedList'
import type { ArchivedEntity, NamedEntity } from '../interfaces/Archive'
import { getArchivedItemsService } from '../services/archiveService'
import { reasonOptions, toOptions } from '../utils/archive'
import ArchivedFilterSelect from './ArchivedFilterSelect.vue'
import ArchivedItemCard from './ArchivedItemCard.vue'
import ArchivedListPanel from './ArchivedListPanel.vue'
import RecoverDialog from './RecoverDialog.vue'

/** Tab "Ítems individuales" of the archived products (RF-PROD-012). */
defineProps<{
  categories: NamedEntity[]
  products: NamedEntity[]
}>()

const emit = defineEmits<{
  recovered: []
}>()

const REASONS = reasonOptions('individually', 'base_product', 'variation_option')

const {
  entries,
  pagination,
  isLoading,
  hasError,
  load,
  search,
  setSearch,
  filters,
  setFilter,
  hasFilters,
  clearFilters,
  setPage,
} = useArchivedList(getArchivedItemsService, {
  categoria: { param: 'category_id', parse: parseId },
  producto: { param: 'product_id', parse: parseId },
  motivo: { param: 'reason', parse: parseOneOf(REASONS.map((reason) => reason.value)) },
})

const recovering = shallowRef<ArchivedEntity | null>(null)

function onRecovered() {
  void load()
  emit('recovered')
}
</script>

<template>
  <ArchivedListPanel
    :entries="entries"
    :key-of="(entry) => entry.id"
    :pagination="pagination"
    :is-loading="isLoading"
    :has-error="hasError"
    :search="search"
    search-placeholder="Buscar por nombre o SKU..."
    :has-filters="hasFilters"
    :noun="['ítem archivado', 'ítems archivados']"
    @search="setSearch"
    @clear="clearFilters"
    @page="setPage"
    @retry="load"
  >
    <template #filters>
      <ArchivedFilterSelect
        label="Categoría"
        all-label="Todas"
        :options="toOptions(categories)"
        :model-value="filters.categoria"
        @update:model-value="setFilter('categoria', $event)"
      />
      <ArchivedFilterSelect
        label="Producto base"
        :options="toOptions(products)"
        searchable
        :model-value="filters.producto"
        @update:model-value="setFilter('producto', $event)"
      />
      <ArchivedFilterSelect
        label="Motivo"
        :options="REASONS"
        :model-value="filters.motivo"
        @update:model-value="setFilter('motivo', $event)"
      />
    </template>

    <template #default="{ entry }">
      <ArchivedItemCard :item="entry" @recover="recovering = { type: 'item', entity: entry }" />
    </template>
  </ArchivedListPanel>

  <RecoverDialog v-model:target="recovering" @recovered="onRecovered" />
</template>
