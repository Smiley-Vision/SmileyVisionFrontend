<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import SectionTabs from '@/modules/admin-products/components/SectionTabs.vue'
import AdminPage from '@/modules/core/components/AdminPage.vue'

import ArchivedItemsPanel from '../components/ArchivedItemsPanel.vue'
import ArchivedProductsPanel from '../components/ArchivedProductsPanel.vue'
import { useArchiveFilterOptions } from '../composables/useArchiveFilterOptions'
import { useArchiveSummary } from '../composables/useArchiveSummary'

type Tab = 'base' | 'items'

const route = useRoute()
const router = useRouter()

const { summary, load: loadSummary } = useArchiveSummary()
const { categories, suppliers, products, load: loadFilterOptions } = useArchiveFilterOptions()

/** Recovering something changes the counts of the tabs and what is worth filtering by. */
function refresh() {
  void loadSummary()
  void loadFilterOptions()
}

const activeTab = computed<Tab>(() => (route.query.pestana === 'items' ? 'items' : 'base'))

const tabs = computed(() => [
  { key: 'base' as const, label: 'Productos base', count: summary.value?.products },
  { key: 'items' as const, label: 'Ítems individuales', count: summary.value?.items },
])

/** Each tab has its own filters, so they start over when switching. */
function selectTab(tab: Tab) {
  void router.replace({ query: tab === 'items' ? { pestana: 'items' } : {} })
}
</script>

<template>
  <AdminPage
    title="Productos"
    description="Productos base e ítems individuales archivados."
    :breadcrumbs="[
      { label: 'Administración de productos', to: { name: 'admin-products' } },
      { label: 'Archivados', to: { name: 'admin-products-archived' } },
      { label: 'Productos' },
    ]"
  >
    <SectionTabs
      :tabs="tabs"
      :active="activeTab"
      aria-label="Productos archivados"
      @select="selectTab"
    />

    <div role="tabpanel">
      <ArchivedProductsPanel
        v-if="activeTab === 'base'"
        :categories="categories"
        :suppliers="suppliers"
        @recovered="refresh"
      />
      <ArchivedItemsPanel
        v-else
        :categories="categories"
        :products="products"
        @recovered="refresh"
      />
    </div>
  </AdminPage>
</template>
