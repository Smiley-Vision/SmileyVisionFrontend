<script setup lang="ts">
import Button from 'primevue/button'
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import { computed, onMounted, ref, shallowRef, watch } from 'vue'

import ImagePickerButton from '@/modules/admin-products/components/ImagePickerButton.vue'
import ProductItemSelector from '@/modules/admin-products/components/ProductItemSelector.vue'
import type { ProductItem } from '@/modules/admin-products/interfaces/ProductItem'
import { countLabel } from '@/modules/admin-products/utils/countLabel'
import Spinner from '@/modules/core/components/Spinner.vue'

import { useArchiveItem } from '../composables/useArchiveItem'
import { useEditProductItems } from '../composables/useEditProductItems'
import ArchiveItemDialog from './ArchiveItemDialog.vue'

const props = defineProps<{
  productId: number
  /** Asks whether what is unsaved can be discarded. */
  askDiscard: () => Promise<boolean>
}>()

const isDirty = defineModel<boolean>('isDirty', { required: true })

const {
  isLoading,
  isSubmitting,
  hasError,
  product,
  productItems,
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
  getItemDetail,
  lensOptions,
  removeItem,
  restoreItem,
  archivedCount,
} = useEditProductItems(props.productId)

const {
  isOpen: isArchiveOpen,
  isSubmitting: isArchiving,
  item: itemToArchive,
  open: openArchive,
  confirm: confirmArchive,
} = useArchiveItem(({ id }) => {
  lensToArchive.value = null
  removeItem(id)
}, restoreItem)

const archivedLabel = computed(() =>
  isLensProduct.value
    ? countLabel(archivedCount.value, 'graduación archivada', 'graduaciones archivadas')
    : countLabel(archivedCount.value, 'variante archivada', 'variantes archivadas'),
)

const archivedLink = {
  name: 'admin-products-archived-products',
  query: { pestana: 'items', producto: String(props.productId) },
}

/** Lenses are shown by series, so the one to archive is picked apart. */
const lensToArchive = shallowRef<ProductItem | null>(null)
watch(selectedLensSeriesKey, () => (lensToArchive.value = null))

/** Set when opening the dialog: archiving shrinks the list while the dialog fades out. */
const isLastItem = ref(false)

function archive(item: ProductItem | null) {
  if (!item) return
  isLastItem.value = productItems.value.length === 1
  openArchive(item)
}

/** Archiving it takes away what is being edited, unless other lenses of its series remain. */
const losesChanges = computed(
  () => isFormModified.value && (!isLensProduct.value || lensOptions.value.length === 1),
)

watch(isFormModified, (isModified) => (isDirty.value = isModified), { immediate: true })

/** Picking another variant replaces the fields, so it asks first if they were edited. */
async function pickProductItem(itemId: number) {
  if (itemId === selectedProductItemId.value) return
  if (!isFormModified.value || (await props.askDiscard())) selectProductItem(itemId)
}

async function pickLensSeries(seriesKey: string) {
  if (seriesKey === selectedLensSeriesKey.value) return
  if (!isFormModified.value || (await props.askDiscard())) selectLensSeries(seriesKey)
}

onMounted(loadData)
</script>

<template>
  <div>
    <Spinner :is-loading="isLoading" text="Cargando ítems..." />

    <div v-if="!isLoading && hasError" class="flex flex-col items-center gap-y-3 py-12 text-center">
      <div class="text-lg font-semibold text-red-600">No se pudieron cargar los ítems.</div>
    </div>

    <div
      v-else-if="!isLoading && !productItems.length"
      class="rounded-xl border border-amber-200 bg-amber-50 p-5 font-semibold text-amber-700"
    >
      Este producto no tiene variantes activas.
      <RouterLink v-if="archivedCount" :to="archivedLink" class="underline">
        Ver {{ archivedLabel }}
      </RouterLink>
    </div>

    <div v-else-if="!isLoading" class="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <section
        class="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-lg"
      >
        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h3 class="text-xl font-bold text-sky-800">
            {{ isLensProduct ? 'Series' : 'Variantes' }}
          </h3>
          <RouterLink
            v-if="archivedCount"
            :to="archivedLink"
            class="flex items-center gap-x-2 text-sm font-semibold text-sky-700 underline hover:text-sky-900"
          >
            <i class="pi pi-box" aria-hidden="true" />
            {{ archivedLabel }}
          </RouterLink>
        </div>

        <ProductItemSelector
          :is-lens-product="isLensProduct"
          :lens-series="lensSeries"
          :product-items="productItems"
          :selected-lens-series-key="selectedLensSeriesKey"
          :selected-product-item-id="selectedProductItemId"
          :fallback-image-path="product?.image_path ?? ''"
          @select-lens-series="pickLensSeries"
          @select-product-item="pickProductItem"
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

        <div class="flex flex-col gap-3 border-t border-slate-200 pt-5">
          <template v-if="isLensProduct">
            <label for="lens-to-archive" class="font-medium text-sky-700">
              Archivar una graduación
            </label>
            <Select
              v-model="lensToArchive"
              input-id="lens-to-archive"
              :options="lensOptions"
              option-label="label"
              option-value="item"
              data-key="id"
              filter
              filter-placeholder="Buscar..."
              empty-filter-message="Sin resultados"
              placeholder="Seleccione la graduación"
              fluid
            />
          </template>
          <Button
            :label="isLensProduct ? 'Archivar graduación' : 'Archivar variante'"
            icon="pi pi-box"
            severity="danger"
            variant="outlined"
            :disabled="isLensProduct && !lensToArchive"
            @click="archive(isLensProduct ? lensToArchive : selectedProductItem)"
          />
        </div>
      </section>
    </div>

    <ArchiveItemDialog
      v-if="itemToArchive"
      v-model:visible="isArchiveOpen"
      :product-name="product?.name ?? ''"
      :sku="itemToArchive.SKU"
      :detail="getItemDetail(itemToArchive)"
      :is-last-item="isLastItem"
      :has-unsaved-changes="losesChanges"
      :is-submitting="isArchiving"
      @confirm="confirmArchive"
    />
  </div>
</template>
