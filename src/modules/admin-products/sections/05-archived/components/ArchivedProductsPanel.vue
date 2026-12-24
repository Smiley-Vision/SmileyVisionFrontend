<script setup lang="ts">
import { shallowRef } from 'vue'

import { parseId, parseOneOf, useArchivedList } from '../composables/useArchivedList'
import type { ArchivedEntity, NamedEntity } from '../interfaces/Archive'
import { getArchivedProductsService } from '../services/archiveService'
import { reasonOptions, toOptions } from '../utils/archive'
import ArchivedFilterSelect from './ArchivedFilterSelect.vue'
import ArchivedListPanel from './ArchivedListPanel.vue'
import ArchivedProductCard from './ArchivedProductCard.vue'
import RecoverDialog from './RecoverDialog.vue'

/** Tab "Productos base" of the archived products (RF-PROD-010). */
defineProps<{
  categories: NamedEntity[]
  suppliers: NamedEntity[]
}>()

const emit = defineEmits<{
  recovered: []
}>()

const REASONS = reasonOptions('individually', 'supplier')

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
} = useArchivedList(getArchivedProductsService, {
  categoria: { param: 'category_id', parse: parseId },
  proveedor: { param: 'supplier_id', parse: parseId },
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
    search-placeholder="Buscar por nombre..."
    :has-filters="hasFilters"
    :noun="['producto base archivado', 'productos base archivados']"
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
        label="Proveedor"
        :options="toOptions(suppliers)"
        searchable
        :model-value="filters.proveedor"
        @update:model-value="setFilter('proveedor', $event)"
      />
      <ArchivedFilterSelect
        label="Motivo"
        :options="REASONS"
        :model-value="filters.motivo"
        @update:model-value="setFilter('motivo', $event)"
      />
    </template>

    <template #default="{ entry }">
      <ArchivedProductCard
        :product="entry"
        @recover="recovering = { type: 'product', entity: entry }"
      />
    </template>
  </ArchivedListPanel>

  <RecoverDialog v-model:target="recovering" @recovered="onRecovered" />
</template>
