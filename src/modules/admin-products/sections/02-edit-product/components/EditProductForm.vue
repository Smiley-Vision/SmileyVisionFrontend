<script setup lang="ts">
import { Form, FormField, type FormSubmitEvent } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Textarea from 'primevue/textarea'
import { computed, onMounted, ref } from 'vue'

import ArchiveConfirmNote from '@/modules/admin-products/components/ArchiveConfirmNote.vue'
import type { Product } from '@/modules/admin-products/interfaces/Product'
import Spinner from '@/modules/core/components/Spinner.vue'

import { useArchiveProduct } from '../composables/useArchiveProduct'
import { useEditProduct } from '../composables/useEditProduct'
import { type UpdateProductFormValues, updateProductSchema } from '../schemas/updateProductSchema'
import ArchiveProductDialog from './ArchiveProductDialog.vue'
import EditProductItemsPanel from './EditProductItemsPanel.vue'

const props = defineProps<{
  productId: number
}>()

const emit = defineEmits<{
  archived: [product: Product, itemsCount: number]
}>()

const backendUrl = import.meta.env.VITE_BACKEND_BASE

const { product, isLoading, isSubmitting, hasError, loadProduct, submitUpdate } = useEditProduct(
  props.productId,
)

const {
  isOpen: isArchiveOpen,
  isSubmitting: isArchiving,
  preview: archivePreview,
  open: openArchive,
  confirm: confirmArchive,
} = useArchiveProduct(props.productId, (itemsCount) => {
  if (product.value) emit('archived', product.value, itemsCount)
})

const resolver = zodResolver(updateProductSchema)
const showItemsModal = ref(false)

const initialValues = computed(() => ({
  name: product.value?.name ?? '',
  description: product.value?.description ?? '',
}))

function handleSubmit(event: FormSubmitEvent) {
  if (!event.valid) return

  void submitUpdate(event.values as UpdateProductFormValues)
}

onMounted(async () => {
  await loadProduct()
})
</script>

<template>
  <Spinner :is-loading="isLoading" text="Cargando..." />

  <div v-if="!isLoading && hasError" class="flex flex-col items-center gap-y-3 py-24 text-center">
    <div class="flex size-20 items-center justify-center rounded-full bg-red-50 text-red-500">
      <i class="pi pi-exclamation-triangle" style="font-size: 2.5rem"></i>
    </div>
    <div class="text-2xl font-semibold text-sky-800">No se pudo cargar el producto</div>
  </div>

  <Form
    v-else-if="!isLoading"
    v-slot="$form"
    :key="product?.id"
    class="flex flex-col items-center w-full max-w-2xl mx-auto gap-8 px-2 py-4"
    :resolver="resolver"
    :initial-values="initialValues"
    @submit="handleSubmit"
  >
    <h2 class="text-3xl font-bold text-sky-800 text-center">Editar {{ product?.name }}</h2>

    <!-- Reached from the public page of the product, or a saved link -->
    <ArchiveConfirmNote v-if="product?.is_archived" tone="warning" class="w-full">
      Este producto está archivado y no se muestra en la tienda. Puede recuperarlo desde
      <RouterLink
        :to="{ name: 'admin-products-archived-products', query: { buscar: product.name } }"
        class="font-bold underline"
        >Archivados → Productos</RouterLink
      >.
    </ArchiveConfirmNote>

    <div class="w-48 h-48 relative group">
      <div
        class="w-full h-full flex items-center justify-center bg-slate-100 border-2 border-solid border-sky-400 rounded-2xl transition hover:bg-sky-50"
      >
        <img
          v-if="product?.image_path"
          :src="`${backendUrl}/storage/${product.image_path}`"
          alt="Vista previa"
          class="object-contain object-center w-full h-full rounded-2xl bg-white"
        />
      </div>
    </div>

    <FormField v-slot="$field" name="name" class="flex w-full flex-col gap-1">
      <label for="name" class="font-medium text-sky-700">Nombre del producto</label>
      <InputText id="name" fluid />
      <Message v-if="$field.invalid" severity="error" size="small">{{
        $field.error?.message
      }}</Message>
    </FormField>

    <FormField v-slot="$field" name="description" class="flex w-full flex-col gap-1">
      <label for="description" class="font-medium text-sky-700">Descripción</label>
      <Textarea id="description" rows="3" fluid class="resize-none" />
      <Message v-if="$field.invalid" severity="error" size="small">{{
        $field.error?.message
      }}</Message>
    </FormField>

    <button
      type="button"
      class="text-sm font-semibold text-sky-700 underline hover:text-sky-900"
      @click="showItemsModal = true"
    >
      Editar variantes/ítems de este producto
    </button>

    <Button
      type="submit"
      label="Guardar cambios"
      fluid
      :loading="isSubmitting"
      :disabled="!($form.name?.dirty || $form.description?.dirty)"
    />

    <section
      v-if="!product?.is_archived"
      class="flex w-full flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <h3 class="font-bold text-sky-800">Archivar producto</h3>
        <p class="mt-1 text-sm leading-6 text-slate-600">
          Se retira de la tienda con todos sus ítems. Podrá recuperarlo después.
        </p>
      </div>
      <Button
        type="button"
        label="Archivar"
        icon="pi pi-box"
        severity="danger"
        variant="outlined"
        class="shrink-0"
        @click="openArchive"
      />
    </section>
  </Form>

  <ArchiveProductDialog
    v-model:visible="isArchiveOpen"
    :product-name="product?.name ?? ''"
    :preview="archivePreview"
    :is-submitting="isArchiving"
    @confirm="confirmArchive"
  />

  <Dialog v-model:visible="showItemsModal" modal :draggable="false" :style="{ width: '64rem' }">
    <template #header>
      <div class="font-semibold text-[#075985]">Editar variantes de {{ product?.name }}</div>
    </template>
    <EditProductItemsPanel :product-id="productId" />
  </Dialog>
</template>
