<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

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
  if (tab === activeTab.value) return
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
    <div
      role="tablist"
      aria-label="Productos archivados"
      class="flex gap-x-2 overflow-x-auto border-b-2 border-slate-200"
    >
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        role="tab"
        :aria-selected="tab.key === activeTab"
        class="-mb-0.5 flex shrink-0 items-center gap-x-2 border-b-[3px] sm:gap-x-3 px-2 py-3 text-base font-bold sm:px-5 sm:text-lg transition-colors"
        :class="
          tab.key === activeTab
            ? 'border-sky-600 text-sky-800'
            : 'border-transparent text-slate-500 hover:text-sky-700'
        "
        @click="selectTab(tab.key)"
      >
        {{ tab.label }}
        <span
          v-if="tab.count !== undefined"
          class="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm font-semibold text-slate-600"
        >
          {{ tab.count }}
        </span>
      </button>
    </div>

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
