<script setup lang="ts">
import { shallowRef } from 'vue'

import AdminPage from '@/modules/core/components/AdminPage.vue'

import ArchivedFilterSelect from '../components/ArchivedFilterSelect.vue'
import ArchivedListPanel from '../components/ArchivedListPanel.vue'
import ArchivedSupplierCard from '../components/ArchivedSupplierCard.vue'
import RecoverDialog from '../components/RecoverDialog.vue'
import { useArchiveFilterOptions } from '../composables/useArchiveFilterOptions'
import { parseId, useArchivedList } from '../composables/useArchivedList'
import type { ArchivedEntity } from '../interfaces/Archive'
import { getArchivedSuppliersService } from '../services/archiveService'
import { toOptions } from '../utils/archive'

/** Suppliers archived in a category and what they affect (RF-ATR-013). */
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
} = useArchivedList(getArchivedSuppliersService, {
  categoria: { param: 'category_id', parse: parseId },
})

const recovering = shallowRef<ArchivedEntity | null>(null)
</script>

<template>
  <AdminPage
    title="Proveedores"
    description="Proveedores archivados y los productos e ítems que dependen de ellos."
    :breadcrumbs="[
      { label: 'Administración de productos', to: { name: 'admin-products' } },
      { label: 'Archivados', to: { name: 'admin-products-archived' } },
      { label: 'Proveedores' },
    ]"
  >
    <ArchivedListPanel
      :entries="entries"
      :key-of="(entry) => `${entry.supplier.id}-${entry.category.id}`"
      :pagination="pagination"
      :is-loading="isLoading"
      :has-error="hasError"
      :search="search"
      search-placeholder="Buscar proveedor..."
      :has-filters="hasFilters"
      :noun="['proveedor archivado', 'proveedores archivados']"
      empty-text="No hay proveedores archivados"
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
      </template>

      <template #default="{ entry }">
        <ArchivedSupplierCard
          :archived="entry"
          @recover="recovering = { type: 'supplier', entity: entry }"
        />
      </template>
    </ArchivedListPanel>
  </AdminPage>

  <RecoverDialog v-model:target="recovering" @recovered="load" />
</template>
