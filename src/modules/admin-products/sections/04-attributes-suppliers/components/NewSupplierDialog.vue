<script setup lang="ts">
import { watch } from 'vue'

import type { Supplier } from '@/modules/admin-products/interfaces/Supplier'

import { MAX_SUPPLIER_NAME_LENGTH, useNewSupplierForm } from '../composables/useNewSupplierForm'
import { CATEGORY_DOT_CLASSES, type CategoryOption } from '../utils/categoryDots'
import CategorySelect from './CategorySelect.vue'
import SupplierModeToggle from './SupplierModeToggle.vue'

/**
 * "Nuevo proveedor" form (RF-ATR-008): a brand-new supplier ("Nuevo", free text name) or one
 * that already supplies another category ("Existente", picked from every supplier).
 */
const visible = defineModel<boolean>('visible', { required: true })

const props = defineProps<{
  categories: CategoryOption[]
  /** Category being viewed; the form opens set to it. */
  defaultCategoryId: number | null
  categoryNameOf: (categoryId: number) => string
  /** Categories a supplier already belongs to, shown next to its name in "Existente". */
  categoriesOfSupplier: (supplierId: number) => CategoryOption[]
}>()

const emit = defineEmits<{
  added: [categoryId: number, supplier: Supplier]
}>()

const {
  mode,
  name,
  supplierId,
  categoryId,
  isSubmitting,
  nameError,
  categoryError,
  canSubmit,
  allSuppliers,
  isLoadingSuppliers,
  reset,
  submit,
} = useNewSupplierForm((id) => props.categoryNameOf(id))

watch(visible, (isVisible) => {
  if (isVisible) reset(props.defaultCategoryId)
})

async function onSubmit() {
  const result = await submit()
  if (!result) return

  emit('added', result.categoryId, result.supplier)
  visible.value = false
}
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    dismissable-mask
    :draggable="false"
    :style="{ width: '34rem' }"
    :breakpoints="{ '640px': '92vw' }"
  >
    <template #header>
      <h2 class="text-2xl font-bold text-sky-800">Nuevo proveedor</h2>
    </template>

    <form class="flex flex-col gap-y-5" novalidate @submit.prevent="onSubmit">
      <div class="flex flex-col gap-y-2">
        <SupplierModeToggle v-model="mode" />
        <p class="text-sm text-slate-500">
          {{
            mode === 'new'
              ? 'Registre un proveedor que aún no existe en el sistema.'
              : 'Añada a la categoría un proveedor que ya surte a otra.'
          }}
        </p>
      </div>

      <div class="flex flex-col gap-y-2">
        <label id="new-supplier-name-label" for="new-supplier-name" class="font-bold text-sky-800">
          Nombre
        </label>
        <InputText
          v-if="mode === 'new'"
          id="new-supplier-name"
          v-model="name"
          placeholder="Ej. Vision Plus"
          :maxlength="MAX_SUPPLIER_NAME_LENGTH"
          :invalid="!!nameError"
          :disabled="isSubmitting"
          autocomplete="off"
          fluid
        />
        <Select
          v-else
          v-model="supplierId"
          :options="allSuppliers"
          option-label="name"
          option-value="id"
          :loading="isLoadingSuppliers"
          :invalid="!!nameError"
          :disabled="isSubmitting"
          placeholder="Seleccione un proveedor"
          empty-message="No hay proveedores registrados"
          empty-filter-message="Ningún proveedor coincide"
          aria-labelledby="new-supplier-name-label"
          filter
          auto-filter-focus
          fluid
        >
          <template #option="{ option }">
            <span class="flex w-full items-center justify-between gap-x-4">
              <span class="truncate">{{ (option as Supplier).name }}</span>
              <span class="flex shrink-0 gap-x-1">
                <span
                  v-for="category in categoriesOfSupplier((option as Supplier).id)"
                  :key="category.id"
                  class="size-2 rounded-full"
                  :class="CATEGORY_DOT_CLASSES[category.slug]"
                  :title="category.name"
                  aria-hidden="true"
                />
              </span>
            </span>
          </template>
        </Select>
        <Message v-if="nameError" severity="error" size="small" variant="simple">
          {{ nameError }}
        </Message>
      </div>

      <div class="flex flex-col gap-y-2">
        <span id="new-supplier-category" class="font-bold text-sky-800">Categoría</span>
        <CategorySelect
          v-model="categoryId"
          :options="categories"
          labelled-by="new-supplier-category"
          :invalid="!!categoryError"
          :disabled="isSubmitting"
        />
        <Message v-if="categoryError" severity="error" size="small" variant="simple">
          {{ categoryError }}
        </Message>
      </div>

      <Button
        type="submit"
        label="Aceptar"
        :disabled="!canSubmit"
        :loading="isSubmitting"
        fluid
        class="mt-1"
      />
    </form>
  </Dialog>
</template>
