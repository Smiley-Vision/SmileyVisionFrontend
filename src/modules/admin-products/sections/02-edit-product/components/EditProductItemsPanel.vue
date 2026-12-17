<script setup lang="ts">
import Button from 'primevue/button'
import InputNumber from 'primevue/inputnumber'
import { onMounted } from 'vue'

import ImagePickerButton from '@/modules/admin-products/components/ImagePickerButton.vue'
import ProductItemSelector from '@/modules/admin-products/components/ProductItemSelector.vue'
import Spinner from '@/modules/core/components/Spinner.vue'

import { useEditProductItems } from '../composables/useEditProductItems'

const props = defineProps<{
  productId: number
}>()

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
  itemPrice,
  isFormModified,
  currentImageSrc,
  selectProductItem,
  selectLensSeries,
  onImageSelected,
  submitForm,
  loadData,
} = useEditProductItems(props.productId)

onMounted(loadData)
</script>

<template>
  <div class="w-full max-w-5xl">
    <Spinner :is-loading="isLoading" text="Cargando ítems..." />

    <div v-if="!isLoading && hasError" class="flex flex-col items-center gap-y-3 py-12 text-center">
      <div class="text-lg font-semibold text-red-600">No se pudieron cargar los ítems.</div>
    </div>

    <div
      v-else-if="!isLoading && !hasProductItems"
      class="rounded-xl border border-amber-200 bg-amber-50 p-5 font-semibold text-amber-700"
    >
      Este producto no tiene variantes/SKU asociados.
    </div>

    <div v-else-if="!isLoading" class="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <section
        class="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-lg"
      >
        <h3 class="text-xl font-bold text-sky-800">
          {{ isLensProduct ? 'Series' : 'Variantes' }}
        </h3>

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
          </template>
          <template #item="{ item }">
            <span class="text-sm font-medium text-slate-600">{{ getItemSubtitle(item) }}</span>
            <span class="text-sm font-semibold text-slate-500"
              >${{ Number(item.price).toFixed(2) }}</span
            >
          </template>
        </ProductItemSelector>
      </section>

      <section
        class="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 shadow-lg"
      >
        <div class="text-sm font-semibold text-slate-500">
          {{ isLensProduct ? 'Serie seleccionada' : 'SKU seleccionado' }}
        </div>
        <div class="text-2xl font-bold text-sky-800">
          {{ isLensProduct ? selectedLensSeries?.label : selectedProductItem?.SKU }}
        </div>

        <ImagePickerButton :preview-url="currentImageSrc || null" @select="onImageSelected" />

        <div class="flex flex-col gap-1">
          <label for="item-price" class="font-medium text-sky-700">Precio</label>
          <InputNumber
            id="item-price"
            v-model="itemPrice"
            mode="currency"
            currency="MXN"
            locale="es-MX"
            :min="0"
            fluid
          />
        </div>

        <Button
          label="Guardar cambios"
          :loading="isSubmitting"
          :disabled="!isFormModified"
          @click="submitForm"
        />
      </section>
    </div>
  </div>
</template>
