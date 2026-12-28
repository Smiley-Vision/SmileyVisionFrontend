<script setup lang="ts">
import type { ProductCategory } from '@/modules/admin-products/interfaces/ProductCategory'
import type { Supplier } from '@/modules/admin-products/interfaces/Supplier'

import { type CategorySupplier, useArchiveSupplier } from '../composables/useArchiveSupplier'
import ArchiveSupplierDialog from './ArchiveSupplierDialog.vue'

/**
 * Details of a supplier: name, category and related products. It can be archived in the category
 * (RF-ATR-010), which can be undone even after closing the dialog.
 */
defineProps<{
  supplier: Supplier | null
  category: ProductCategory | null
}>()

const emit = defineEmits<{
  close: []
  archived: [target: CategorySupplier]
  restored: [target: CategorySupplier]
}>()

const { isOpen, isSubmitting, target, preview, open, confirm } = useArchiveSupplier(
  (archived) => emit('archived', archived),
  (restored) => emit('restored', restored),
)
</script>

<template>
  <Dialog
    :visible="supplier !== null"
    modal
    dismissable-mask
    :close-on-escape="!isOpen"
    :draggable="false"
    :style="{ width: '34rem' }"
    :breakpoints="{ '640px': '92vw' }"
    @update:visible="!$event && emit('close')"
  >
    <template #header>
      <h2 class="text-2xl font-bold text-sky-800">Detalles del proveedor</h2>
    </template>

    <div v-if="supplier" class="flex flex-col gap-y-5">
      <dl class="flex flex-wrap gap-x-12 gap-y-5">
        <div>
          <dt class="font-bold text-sky-800">Nombre</dt>
          <dd class="mt-1 text-slate-700">{{ supplier.name }}</dd>
        </div>
        <div>
          <dt class="font-bold text-sky-800">Categoría</dt>
          <dd class="mt-1 text-slate-700">{{ category?.name }}</dd>
        </div>
        <div class="flex w-full items-center justify-between rounded-xl bg-sky-50 px-5 py-4">
          <dt class="font-bold text-sky-800">Productos relacionados</dt>
          <dd class="text-lg text-sky-800">{{ supplier.products_count ?? '—' }}</dd>
        </div>
      </dl>

      <Button
        label="Archivar"
        icon="pi pi-box"
        severity="danger"
        fluid
        @click="category && open({ category, supplier })"
      />
    </div>
  </Dialog>

  <ArchiveSupplierDialog
    v-model:visible="isOpen"
    :supplier-name="target?.supplier.name ?? ''"
    :category-name="target?.category.name ?? ''"
    :preview="preview"
    :is-submitting="isSubmitting"
    @confirm="confirm"
  />
</template>
