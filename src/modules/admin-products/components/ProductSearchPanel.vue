<script setup lang="ts">
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Paginator, { type PageState } from 'primevue/paginator'
import Select from 'primevue/select'
import { computed, onMounted } from 'vue'

import { useAdminProductSearch } from '@/modules/admin-products/composables/useAdminProductSearch'
import type { Product } from '@/modules/admin-products/interfaces/Product'
import Spinner from '@/modules/core/components/Spinner.vue'

/**
 * Product search (name + category) with pagination, meant to sit inside an `AdminPage`. It knows
 * nothing about what happens when a product is picked: each section renders its own card through
 * the default slot, which also gets the product's category name.
 */
defineSlots<{
  default(props: { product: Product; categoryName: string | undefined }): unknown
}>()

const {
  query,
  selectedCategoryId,
  categories,
  products,
  pagination,
  isLoading,
  hasError,
  onQueryChange,
  onCategoryChange,
  setPage,
  init,
} = useAdminProductSearch()

const categoryOptions = computed(() => [
  { id: 0, name: 'Todas las categorías' },
  ...categories.value,
])

const categoryNames = computed(
  () => new Map(categories.value.map((category) => [category.id, category.name])),
)

const resultsLabel = computed(() => {
  const total = pagination.value.total
  return total === 1 ? '1 producto' : `${total} productos`
})

const first = computed(() => (pagination.value.current_page - 1) * pagination.value.per_page)

function onPageChange(event: PageState) {
  setPage(event.page + 1)
}

/** Reloads the current page, e.g. after a product was archived. */
function refresh() {
  setPage(pagination.value.current_page)
}

defineExpose({ refresh })

onMounted(init)
</script>

<template>
  <div class="flex flex-col gap-y-6">
    <!-- Toolbar -->
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div class="flex flex-col gap-3 sm:flex-row">
        <IconField class="w-full sm:w-80">
          <InputIcon class="pi pi-search" />
          <InputText
            v-model="query"
            placeholder="Buscar por nombre..."
            aria-label="Buscar por nombre"
            fluid
            @input="onQueryChange"
          />
        </IconField>
        <Select
          v-model="selectedCategoryId"
          :options="categoryOptions"
          option-label="name"
          option-value="id"
          aria-label="Categoría"
          class="w-full sm:w-60"
          @update:model-value="onCategoryChange"
        />
      </div>

      <span v-if="!isLoading && !hasError" class="text-sm font-semibold text-slate-500">
        {{ resultsLabel }}
      </span>
    </div>

    <Spinner :is-loading="isLoading" text="Buscando productos..." />

    <div v-if="!isLoading && hasError" class="flex flex-col items-center gap-y-3 py-24 text-center">
      <div class="flex size-20 items-center justify-center rounded-full bg-red-50 text-red-500">
        <i class="pi pi-exclamation-triangle" style="font-size: 2.5rem"></i>
      </div>
      <div class="text-2xl font-semibold text-sky-800">No se pudo completar la búsqueda</div>
    </div>

    <div
      v-else-if="!isLoading && products.length === 0"
      class="flex flex-col items-center gap-y-3 py-24 text-center"
    >
      <div class="flex size-20 items-center justify-center rounded-full bg-sky-50 text-sky-500">
        <i class="pi pi-inbox" style="font-size: 2.5rem"></i>
      </div>
      <div class="text-2xl font-semibold text-sky-800">No se encontraron productos</div>
      <div class="text-slate-500">Intenta con otro nombre o categoría.</div>
    </div>

    <template v-else-if="!isLoading">
      <ul class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:gap-6">
        <li v-for="product in products" :key="product.id">
          <slot :product="product" :category-name="categoryNames.get(product.category_id)" />
        </li>
      </ul>

      <Paginator
        v-if="pagination.last_page > 1"
        :rows="pagination.per_page"
        :total-records="pagination.total"
        :first="first"
        @page="onPageChange"
      />
    </template>
  </div>
</template>
