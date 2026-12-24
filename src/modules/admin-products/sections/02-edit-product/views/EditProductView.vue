<script setup lang="ts">
import Dialog from 'primevue/dialog'
import { ref } from 'vue'

import ProductSearchCard from '@/modules/admin-products/components/ProductSearchCard.vue'
import ProductSearchPanel from '@/modules/admin-products/components/ProductSearchPanel.vue'
import AdminPage from '@/modules/core/components/AdminPage.vue'

import EditProductForm from '../components/EditProductForm.vue'
import { useEditProductModal } from '../composables/useEditProductModal'

const searchPanelRef = ref<InstanceType<typeof ProductSearchPanel> | null>(null)

const { selectedProductId, isOpen, open, close } = useEditProductModal()

function handleProductArchived() {
  close()
  searchPanelRef.value?.refresh()
}
</script>

<template>
  <AdminPage
    title="Editar producto"
    description="Seleccione un producto para actualizar su información, imágenes y artículos."
    :breadcrumbs="[
      { label: 'Administración de productos', to: { name: 'admin-products' } },
      { label: 'Editar producto' },
    ]"
  >
    <ProductSearchPanel ref="searchPanelRef" v-slot="{ product, categoryName }">
      <ProductSearchCard
        :product="product"
        :category-name="categoryName"
        action-label="Editar"
        action-icon="pi-pencil"
        @click="open(product.id)"
      />
    </ProductSearchPanel>
  </AdminPage>

  <Dialog v-model:visible="isOpen" modal :draggable="false" :style="{ width: '36rem' }">
    <EditProductForm
      v-if="selectedProductId"
      :product-id="selectedProductId"
      @archived="handleProductArchived"
    />
  </Dialog>
</template>
