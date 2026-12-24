<script setup lang="ts">
import { parseId, parseOneOf, useArchivedList } from '../composables/useArchivedList'
import type { ItemArchiveReasonType, NamedEntity } from '../interfaces/Archive'
import { getArchivedItemsService } from '../services/archiveService'
import ArchivedFilterSelect from './ArchivedFilterSelect.vue'
import ArchivedItemCard from './ArchivedItemCard.vue'
import ArchivedListPanel from './ArchivedListPanel.vue'

/** Tab "Ítems individuales" of the archived products (RF-PROD-012). */
defineProps<{
  categories: NamedEntity[]
  products: NamedEntity[]
}>()

const REASONS: { value: ItemArchiveReasonType; label: string }[] = [
  { value: 'individually', label: 'Archivado individualmente' },
  { value: 'base_product', label: 'Producto base archivado' },
  { value: 'variation_option', label: 'Valor archivado' },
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
} = useArchivedList(getArchivedItemsService, {
  categoria: { param: 'category_id', parse: parseId },
  producto: { param: 'product_id', parse: parseId },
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
      <ArchivedItemCard :item="entry" />
    </template>
  </ArchivedListPanel>
</template>
