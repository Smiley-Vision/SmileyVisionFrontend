<script setup lang="ts">
import { shallowRef } from 'vue'

import AdminPage from '@/modules/core/components/AdminPage.vue'

import ArchivedFilterSelect from '../components/ArchivedFilterSelect.vue'
import ArchivedListPanel from '../components/ArchivedListPanel.vue'
import ArchivedValueCard from '../components/ArchivedValueCard.vue'
import RecoverDialog from '../components/RecoverDialog.vue'
import { useArchiveFilterOptions } from '../composables/useArchiveFilterOptions'
import { parseId, useArchivedList } from '../composables/useArchivedList'
import type { ArchivedEntity } from '../interfaces/Archive'
import { getArchivedVariationOptionsService } from '../services/archiveService'
import { toOptions } from '../utils/archive'

/** Archived attribute values and the items they affect (RF-ATR-011). */
const { categories, attributes, load: loadFilterOptions } = useArchiveFilterOptions()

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
} = useArchivedList(getArchivedVariationOptionsService, {
  categoria: { param: 'category_id', parse: parseId },
  atributo: { param: 'variation_id', parse: parseId },
})

const recovering = shallowRef<ArchivedEntity | null>(null)

/** Recovering the last value of an attribute leaves nothing to filter by it. */
function onRecovered() {
  void load()
  void loadFilterOptions()
}
</script>

<template>
  <AdminPage
    title="Atributos"
    description="Valores de atributo archivados y los ítems que dependen de ellos."
    :breadcrumbs="[
      { label: 'Administración de productos', to: { name: 'admin-products' } },
      { label: 'Archivados', to: { name: 'admin-products-archived' } },
      { label: 'Atributos' },
    ]"
  >
    <ArchivedListPanel
      :entries="entries"
      :key-of="(entry) => entry.id"
      :pagination="pagination"
      :is-loading="isLoading"
      :has-error="hasError"
      :search="search"
      search-placeholder="Buscar valor o atributo..."
      :has-filters="hasFilters"
      :noun="['valor archivado', 'valores archivados']"
      empty-text="No hay valores de atributo archivados"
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
          label="Atributo"
          searchable
          :options="toOptions(attributes)"
          :model-value="filters.atributo"
          @update:model-value="setFilter('atributo', $event)"
        />
      </template>

      <template #default="{ entry }">
        <ArchivedValueCard
          :option="entry"
          @recover="recovering = { type: 'variation_option', entity: entry }"
        />
      </template>
    </ArchivedListPanel>
  </AdminPage>

  <RecoverDialog v-model:target="recovering" @recovered="onRecovered" />
</template>
