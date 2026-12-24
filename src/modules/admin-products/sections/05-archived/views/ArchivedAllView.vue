<script setup lang="ts">
import { shallowRef } from 'vue'

import AdminPage from '@/modules/core/components/AdminPage.vue'

import ArchivedEntitiesTable from '../components/ArchivedEntitiesTable.vue'
import ArchivedFilterSelect from '../components/ArchivedFilterSelect.vue'
import ArchivedListPanel from '../components/ArchivedListPanel.vue'
import RecoverDialog from '../components/RecoverDialog.vue'
import { useArchiveFilterOptions } from '../composables/useArchiveFilterOptions'
import { parseId, parseOneOf, useArchivedList } from '../composables/useArchivedList'
import type { ArchivedEntity } from '../interfaces/Archive'
import { getArchivedEntitiesService } from '../services/archiveService'
import { ENTITY_TYPE_LABELS, reasonOptions, toEntityRow, toOptions } from '../utils/archive'

/** Archived entities of every type, in one table (RF-PROD-015). */
const TYPES = Object.entries(ENTITY_TYPE_LABELS).map(([value, label]) => ({ value, label }))
const REASONS = reasonOptions('individually', 'supplier', 'base_product', 'variation_option')

const { categories } = useArchiveFilterOptions()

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
} = useArchivedList(getArchivedEntitiesService, {
  tipo: { param: 'type', parse: parseOneOf(TYPES.map((type) => type.value)) },
  categoria: { param: 'category_id', parse: parseId },
  motivo: { param: 'reason', parse: parseOneOf(REASONS.map((reason) => reason.value)) },
})

const recovering = shallowRef<ArchivedEntity | null>(null)
</script>

<template>
  <AdminPage
    title="Todos"
    description="Cada entidad aparece una sola vez, con todos sus motivos de archivado."
    :breadcrumbs="[
      { label: 'Administración de productos', to: { name: 'admin-products' } },
      { label: 'Archivados', to: { name: 'admin-products-archived' } },
      { label: 'Todos' },
    ]"
  >
    <ArchivedListPanel
      :entries="entries"
      :key-of="(entry) => toEntityRow(entry).key"
      :pagination="pagination"
      :is-loading="isLoading"
      :has-error="hasError"
      :search="search"
      search-placeholder="Buscar por nombre o SKU..."
      :has-filters="hasFilters"
      :noun="['entidad archivada', 'entidades archivadas']"
      @search="setSearch"
      @clear="clearFilters"
      @page="setPage"
      @retry="load"
    >
      <template #filters>
        <ArchivedFilterSelect
          label="Tipo"
          :options="TYPES"
          :model-value="filters.tipo"
          @update:model-value="setFilter('tipo', $event)"
        />
        <ArchivedFilterSelect
          label="Categoría"
          all-label="Todas"
          :options="toOptions(categories)"
          :model-value="filters.categoria"
          @update:model-value="setFilter('categoria', $event)"
        />
        <ArchivedFilterSelect
          label="Motivo"
          :options="REASONS"
          :model-value="filters.motivo"
          @update:model-value="setFilter('motivo', $event)"
        />
      </template>

      <template #list="{ entries: entities }">
        <ArchivedEntitiesTable :entities="entities" @recover="recovering = $event" />
      </template>
    </ArchivedListPanel>
  </AdminPage>

  <RecoverDialog v-model:target="recovering" @recovered="load" />
</template>
