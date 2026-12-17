<script setup lang="ts">
import Dialog from 'primevue/dialog'
import { ref } from 'vue'

import ProductSearchCard from '@/modules/admin-products/components/ProductSearchCard.vue'
import ProductSearchPanel from '@/modules/admin-products/components/ProductSearchPanel.vue'

import EditProductForm from '../components/EditProductForm.vue'
import { useEditProductModal } from '../composables/useEditProductModal'

const searchPanelRef = ref<InstanceType<typeof ProductSearchPanel> | null>(null)

const { selectedProductId, isOpen, open, close } = useEditProductModal()

function handleProductDeleted() {
  close()
  searchPanelRef.value?.refresh()
}
</script>

<template>
  <ProductSearchPanel
    ref="searchPanelRef"
    v-slot="{ product }"
    title="Busque un producto para editar"
  >
    <ProductSearchCard :product="product" @click="open(product.id)" />
  </ProductSearchPanel>

  <Dialog v-model:visible="isOpen" modal :draggable="false" :style="{ width: '36rem' }">
    <EditProductForm
      v-if="selectedProductId"
      :product-id="selectedProductId"
      @deleted="handleProductDeleted"
    />
  </Dialog>
</template>
