<script setup lang="ts">
import Dialog from 'primevue/dialog'
import { ref } from 'vue'

import ProductSearchCard from '@/modules/admin-products/components/ProductSearchCard.vue'
import ProductSearchPanel from '@/modules/admin-products/components/ProductSearchPanel.vue'
import type { Product } from '@/modules/admin-products/interfaces/Product'
import { recoverProductService } from '@/modules/admin-products/services/archivingService'
import { itemsLabel } from '@/modules/admin-products/utils/countLabel'
import AdminPage from '@/modules/core/components/AdminPage.vue'

import EditProductForm from '../components/EditProductForm.vue'
import { useArchivedToast } from '../composables/useArchivedToast'
import { useEditProductModal } from '../composables/useEditProductModal'

const searchPanelRef = ref<InstanceType<typeof ProductSearchPanel> | null>(null)

const { selectedProductId, isOpen, open, close } = useEditProductModal()

const notifyArchived = useArchivedToast()

function refreshList() {
  searchPanelRef.value?.refresh()
}

/** Told from here and not from the form, which is gone by the time it is undone. */
function handleProductArchived(product: Product, itemsCount: number) {
  close()
  refreshList()
  notifyArchived({
    summary: 'Producto archivado',
    message: itemsCount
      ? `Se archivaron ${product.name} y ${itemsLabel(itemsCount)}.`
      : `Se archivó ${product.name}.`,
    to: { name: 'admin-products-archived-products', query: { buscar: product.name } },
    undo: () => recoverProductService(product.id),
    onUndone: refreshList,
  })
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
