<script setup lang="ts">
import { Form, FormField } from '@primevue/forms'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { onMounted, ref } from 'vue'

import AdminPage from '@/modules/core/components/AdminPage.vue'

import CreateEquipmentItemFields from '../components/CreateEquipmentItemFields.vue'
import CreateFrameItemFields from '../components/CreateFrameItemFields.vue'
import CreateLensSeriesList from '../components/CreateLensSeriesList.vue'
import CreateProductAttributesSection from '../components/CreateProductAttributesSection.vue'
import CreateProductBaseFields from '../components/CreateProductBaseFields.vue'
import CreateProductCategoryPicker from '../components/CreateProductCategoryPicker.vue'
import { useCreateProductForm } from '../composables/useCreateProductForm'
import type { FrameFieldsHandle } from '../composables/useFrameVariants'
import { getLensMeasures } from '../utils/lensOptions'

const baseFieldsRef = ref<InstanceType<typeof CreateProductBaseFields> | null>(null)
const frameFieldsRef = ref<FrameFieldsHandle | null>(null)

const {
  catalog,
  lensSeries,
  isSubmitting,
  selectedTypeSlug,
  typeCards,
  resolver,
  initialValues,
  attributeVariations,
  hasMultipleAttributeValues,
  selectProductType,
  retryLoadAttributes,
  handleSubmit,
} = useCreateProductForm(frameFieldsRef)

onMounted(catalog.loadCategories)
</script>

<template>
  <AdminPage
    title="Crear producto"
    description="Elija el tipo de producto y complete su información, atributos y artículos."
    :breadcrumbs="[
      { label: 'Administración de productos', to: { name: 'admin-products' } },
      { label: 'Crear producto' },
    ]"
  >
    <div
      class="flex w-full max-w-4xl flex-col self-center gap-8 rounded-2xl border border-slate-200 bg-white px-6 py-6 shadow-sm md:px-10 md:py-10"
    >
      <div v-if="catalog.isLoadingCategories.value" class="flex flex-col items-center gap-y-6 py-8">
        <div class="text-sky-600 pi pi-spinner-dotted animate-spin" style="font-size: 5rem"></div>
        <div class="text-xl font-semibold text-sky-700">Cargando formulario...</div>
      </div>

      <div
        v-else-if="catalog.hasError.value"
        class="flex flex-col items-center gap-y-3 py-24 text-center"
      >
        <div class="flex size-20 items-center justify-center rounded-full bg-red-50 text-red-500">
          <i class="pi pi-exclamation-triangle" style="font-size: 2.5rem"></i>
        </div>
        <div class="text-2xl font-semibold text-sky-800">No se pudieron cargar las categorías</div>
        <div class="max-w-md text-slate-500">
          Verifica tu conexión o que el servidor esté disponible e intenta de nuevo.
        </div>
        <Button label="Reintentar" @click="catalog.loadCategories()" />
      </div>

      <template v-else>
        <section class="flex flex-col gap-4">
          <h3 class="text-xl font-bold text-sky-800">Tipo de producto</h3>
          <CreateProductCategoryPicker
            :cards="typeCards"
            :selected="selectedTypeSlug"
            @select="selectProductType"
          />
        </section>

        <Form
          v-if="selectedTypeSlug"
          :key="selectedTypeSlug"
          class="flex flex-col gap-8"
          :resolver="resolver"
          :initial-values="initialValues"
          @submit="handleSubmit"
        >
          <FormField name="category_id" as-child />

          <CreateProductBaseFields
            ref="baseFieldsRef"
            :suppliers="catalog.suppliers.value"
            :is-suppliers-loading="catalog.isLoadingSuppliers.value"
            :is-lens-category="selectedTypeSlug === 'micas'"
          />

          <div v-if="catalog.isLoadingVariations.value" class="text-slate-600">
            <i class="pi pi-spinner-dotted animate-spin"></i> Cargando atributos...
          </div>
          <div v-else-if="catalog.hasVariationsError.value" class="flex items-center gap-4">
            <Message severity="error" class="flex-1">
              No se pudieron cargar los atributos de esta categoría.
            </Message>
            <Button label="Reintentar" @click="retryLoadAttributes" />
          </div>
          <CreateProductAttributesSection
            v-else-if="attributeVariations.length > 0"
            :variations="attributeVariations"
            :multiple="hasMultipleAttributeValues"
          />

          <CreateEquipmentItemFields v-if="selectedTypeSlug === 'equipos'" />

          <CreateFrameItemFields
            v-if="selectedTypeSlug === 'armazones'"
            ref="frameFieldsRef"
            :variations="attributeVariations"
            :base-image-preview-url="baseFieldsRef?.previewUrl ?? null"
          />

          <CreateLensSeriesList
            v-if="selectedTypeSlug === 'micas'"
            :series="lensSeries.series"
            :measures="getLensMeasures(catalog.productVariations.value)"
            :row-errors="lensSeries.rowErrors.value"
            :overlap-warnings="lensSeries.overlapWarnings.value"
            :base-image-preview-url="baseFieldsRef?.previewUrl ?? null"
            @add="lensSeries.addSeries()"
            @remove="lensSeries.removeSeries"
            @select-image="lensSeries.setSeriesImage"
            @clear-image="lensSeries.clearSeriesImage"
          />

          <Button
            type="submit"
            label="Crear producto"
            :loading="isSubmitting"
            :disabled="catalog.isLoadingVariations.value || catalog.hasVariationsError.value"
            size="large"
          />
        </Form>
      </template>
    </div>
  </AdminPage>
</template>
