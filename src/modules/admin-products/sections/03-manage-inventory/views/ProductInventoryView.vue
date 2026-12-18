<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import ProductItemSelector from '@/modules/admin-products/components/ProductItemSelector.vue'
import AdminPage, { type AdminBreadcrumb } from '@/modules/core/components/AdminPage.vue'
import Spinner from '@/modules/core/components/Spinner.vue'
import { formatLensValue } from '@/modules/core/utils/productApiAdapters'

import BranchStockEditor from '../components/BranchStockEditor.vue'
import LensItemScopePicker from '../components/LensItemScopePicker.vue'
import { useProductInventory } from '../composables/useProductInventory'

const backendUrl = import.meta.env.VITE_BACKEND_BASE

const route = useRoute()

const {
  isLoading,
  isSubmitting,
  hasError,
  product,
  productItems,
  hasProductItems,
  isLensProduct,
  lensSeries,
  selectedLensSeries,
  selectedLensSeriesKey,
  selectedProductItem,
  selectedProductItemId,
  getItemSubtitle,
  lensSelectionMode,
  selectedLensItem,
  selectedLensItemValues,
  lensSphereOptions,
  lensCylinderOptions,
  branchOffices,
  selectedOfficeId,
  selectedOfficeName,
  totalStock,
  selectedItemTotalStock,
  stockScopeLabel,
  productStock,
  initialStock,
  isStockModified,
  stockDelta,
  selectedItemImageSrc,
  selectOffice,
  selectProductItem,
  selectLensSeries,
  setLensSelectionMode,
  selectLensItemBySphereCylinder,
  submitForm,
  loadData,
} = useProductInventory(Number(route.params.id))

const pageTitle = computed(() => product.value?.name ?? 'Disponibilidad')

const breadcrumbs = computed<AdminBreadcrumb[]>(() => [
  { label: 'Administración de productos', to: { name: 'admin-products' } },
  { label: 'Inventario', to: { name: 'admin-products-availability' } },
  { label: pageTitle.value },
])

const pageDescription = computed(() => {
  if (isLoading.value || hasError.value) return undefined
  return isLensProduct.value
    ? 'Seleccione una serie y una sucursal. Por defecto, el valor que capture se aplica a todas las combinaciones de esa serie; también puede elegir un artículo específico.'
    : 'Seleccione una variante y una sucursal. El valor que capture reemplaza el stock actual de esa variante en esa sucursal.'
})

onMounted(loadData)
</script>

<template>
  <AdminPage :title="pageTitle" :description="pageDescription" :breadcrumbs="breadcrumbs">
    <Spinner :is-loading="isLoading" text="Cargando..." />

    <div v-if="!isLoading && hasError" class="flex flex-col items-center gap-y-3 py-24 text-center">
      <div class="flex size-20 items-center justify-center rounded-full bg-red-50 text-red-500">
        <i class="pi pi-exclamation-triangle" style="font-size: 2.5rem"></i>
      </div>
      <div class="text-2xl font-semibold text-sky-800">No se pudo cargar el producto</div>
    </div>

    <form v-else-if="!isLoading" class="flex flex-col gap-6" @submit.prevent="submitForm">
      <div
        v-if="!hasProductItems"
        class="rounded-xl border border-amber-200 bg-amber-50 p-5 font-semibold text-amber-700"
      >
        Este producto no tiene variantes/SKU asociados.
      </div>

      <div v-else class="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section
          class="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-lg"
        >
          <div class="flex items-center justify-between gap-4">
            <div>
              <h3 class="text-xl font-bold text-sky-800">
                {{ isLensProduct ? 'Series' : 'Variantes' }}
              </h3>
              <p class="text-sm font-medium text-slate-500">
                {{
                  isLensProduct
                    ? `${lensSeries.length} series disponibles para administrar.`
                    : `${productItems.length} SKU disponibles para administrar.`
                }}
              </p>
            </div>
            <div class="rounded-lg bg-sky-50 px-4 py-2 text-right">
              <div class="text-xs font-semibold text-sky-600">Stock total</div>
              <div class="text-2xl font-bold text-sky-800">{{ totalStock }}</div>
            </div>
          </div>

          <ProductItemSelector
            :is-lens-product="isLensProduct"
            :lens-series="lensSeries"
            :product-items="productItems"
            :selected-lens-series-key="selectedLensSeriesKey"
            :selected-product-item-id="selectedProductItemId"
            :fallback-image-path="product?.image_path ?? ''"
            @select-lens-series="selectLensSeries"
            @select-product-item="selectProductItem"
          >
            <template #series="{ series }">
              <span class="text-sm font-medium text-slate-600"
                >${{ Number(series.price || 0).toFixed(2) }}</span
              >
              <span class="text-xs font-medium text-slate-600">
                Esfera {{ formatLensValue(series.sphereMin) }} a
                {{ formatLensValue(series.sphereMax) }}
              </span>
              <span class="text-xs font-medium text-slate-600">
                Cilindro {{ formatLensValue(series.cylinderMax) }} a
                {{ formatLensValue(series.cylinderMin) }}
              </span>
              <span class="text-sm font-semibold text-emerald-700"
                >Total: {{ series.totalStock }}</span
              >
            </template>
            <template #item="{ item }">
              <span class="text-sm font-medium text-slate-600">{{ getItemSubtitle(item) }}</span>
              <span class="text-sm font-semibold text-emerald-700">Total: {{ item.stock }}</span>
            </template>
          </ProductItemSelector>
        </section>

        <section
          class="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 shadow-lg"
        >
          <div class="flex gap-4">
            <img
              v-if="selectedItemImageSrc"
              :src="`${backendUrl}/storage/${selectedItemImageSrc}`"
              alt="Vista previa"
              class="h-28 w-28 rounded-xl border border-sky-200 bg-white object-contain object-center"
            />
            <div class="flex flex-col justify-center">
              <div class="text-sm font-semibold text-slate-500">
                {{ isLensProduct ? 'Serie seleccionada' : 'SKU seleccionado' }}
              </div>
              <div class="text-2xl font-bold text-sky-800">
                {{ isLensProduct ? selectedLensSeries?.label : selectedProductItem?.SKU }}
              </div>
              <div class="text-sm font-medium text-slate-600">
                {{
                  isLensProduct
                    ? `$${Number(selectedLensSeries?.price || 0).toFixed(2)}`
                    : getItemSubtitle(selectedProductItem)
                }}
              </div>
              <div
                v-if="isLensProduct && lensSelectionMode === 'item'"
                class="text-xs font-medium text-slate-500"
              >
                SKU: {{ selectedLensItem?.SKU ?? '—' }}
              </div>
            </div>
          </div>

          <LensItemScopePicker
            v-if="isLensProduct && selectedLensSeries"
            :mode="lensSelectionMode"
            :sphere-options="lensSphereOptions"
            :cylinder-options="lensCylinderOptions"
            :selected-values="selectedLensItemValues"
            @update:mode="setLensSelectionMode"
            @select-item="selectLensItemBySphereCylinder"
          />

          <BranchStockEditor
            v-model:stock="productStock"
            :branch-offices="branchOffices"
            :selected-office-id="selectedOfficeId"
            :selected-office-name="selectedOfficeName"
            :initial-stock="initialStock"
            :stock-scope-label="stockScopeLabel"
            :selected-item-total-stock="selectedItemTotalStock"
            :stock-delta="stockDelta"
            :is-submitting="isSubmitting"
            :is-stock-modified="isStockModified"
            @select-office="selectOffice"
          />
        </section>
      </div>
    </form>
  </AdminPage>
</template>
