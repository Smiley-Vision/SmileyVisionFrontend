<script setup lang="ts">
import { parseId, parseOneOf, useArchivedList } from '../composables/useArchivedList'
import type { NamedEntity, ProductArchiveReasonType } from '../interfaces/Archive'
import { getArchivedProductsService } from '../services/archiveService'
import ArchivedFilterSelect from './ArchivedFilterSelect.vue'
import ArchivedListPanel from './ArchivedListPanel.vue'
import ArchivedProductCard from './ArchivedProductCard.vue'

/** Tab "Productos base" of the archived products (RF-PROD-010). */
defineProps<{
  categories: NamedEntity[]
  suppliers: NamedEntity[]
}>()

const REASONS: { value: ProductArchiveReasonType; label: string }[] = [
  { value: 'individually', label: 'Archivado individualmente' },
  { value: 'supplier', label: 'Proveedor padre archivado' },
]

const toOptions = (entities: NamedEntity[]) =>
  entities.map(({ id, name }) => ({ value: id, label: name }))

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
</script>

<template>
  <ArchivedListPanel
    :entries="entries"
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
      <ArchivedProductCard :product="entry" />
    </template>
  </ArchivedListPanel>
</template>
