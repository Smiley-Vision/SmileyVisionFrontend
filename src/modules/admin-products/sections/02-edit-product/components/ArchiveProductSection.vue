<script setup lang="ts">
import type { Product } from '@/modules/admin-products/interfaces/Product'

import { useArchiveProduct } from '../composables/useArchiveProduct'
import ArchiveProductDialog from './ArchiveProductDialog.vue'

/**
 * "Archivar producto", apart from the form it goes with. Once archived it shows nothing, but it
 * has to stay mounted to tell when that is undone.
 */
const props = defineProps<{
  product: Product
  hasUnsavedChanges: boolean
}>()

const emit = defineEmits<{
  archived: []
  undone: []
}>()

const { isOpen, isSubmitting, preview, open, confirm } = useArchiveProduct(
  () => props.product,
  () => emit('archived'),
  () => emit('undone'),
)
</script>

<template>
  <section
    v-if="!product.is_archived"
    class="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-8"
  >
    <div>
      <h2 class="font-bold text-sky-800">Archivar producto</h2>
      <p class="mt-1 text-sm leading-6 text-slate-600">
        Se retira de la tienda con todos sus ítems. Podrá recuperarlo después.
      </p>
    </div>
    <Button
      label="Archivar"
      icon="pi pi-box"
      severity="danger"
      variant="outlined"
      class="shrink-0"
      @click="open"
    />
  </section>

  <ArchiveProductDialog
    v-model:visible="isOpen"
    :product-name="product.name"
    :preview="preview"
    :has-unsaved-changes="hasUnsavedChanges"
    :is-submitting="isSubmitting"
    @confirm="confirm"
  />
</template>
