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
 * Product search (name + category) with pagination. It knows nothing about what happens when a
 * product is picked: each section renders its own card through the default slot.
 */
defineProps<{
  title: string
}>()

defineSlots<{
  default(props: { product: Product }): unknown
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

const first = computed(() => (pagination.value.current_page - 1) * pagination.value.per_page)

function onPageChange(event: PageState) {
  setPage(event.page + 1)
}

/** Reloads the current page, e.g. after a product was deleted. */
function refresh() {
  setPage(pagination.value.current_page)
}

defineExpose({ refresh })

onMounted(init)
</script>

<template>
  <div class="flex flex-col lg:px-32 px-6 lg:py-10 py-6 lg:gap-y-8 gap-y-6">
    <div class="text-4xl font-semibold text-sky-800">{{ title }}</div>

    <div
      class="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-md sm:flex-row sm:items-center"
    >
      <IconField class="w-full sm:w-2/3">
        <InputIcon class="pi pi-search" />
        <InputText
          v-model="query"
          placeholder="Buscar por nombre..."
          class="h-12 w-full text-base"
          fluid
          @input="onQueryChange"
        />
      </IconField>

      <div class="hidden h-10 w-px shrink-0 bg-slate-200 sm:block"></div>

      <Select
        v-model="selectedCategoryId"
        :options="categoryOptions"
        option-label="name"
        option-value="id"
        placeholder="Selecciona una categoría"
        class="h-12 w-full sm:w-1/3"
        @update:model-value="onCategoryChange"
      />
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
      <div class="grid grid-cols-2 gap-4 pt-4 sm:grid-cols-3 lg:grid-cols-4 xl:gap-6">
        <div v-for="product in products" :key="product.id">
          <slot :product="product" />
        </div>
      </div>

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
