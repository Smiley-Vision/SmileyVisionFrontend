<script setup lang="ts">
import ProductSearchCard from '@/modules/admin-products/components/ProductSearchCard.vue'
import ProductSearchPanel from '@/modules/admin-products/components/ProductSearchPanel.vue'
import AdminPage from '@/modules/core/components/AdminPage.vue'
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
    <ProductSearchPanel v-slot="{ product, categoryName }">
      <ProductSearchCard
        :product="product"
        :category-name="categoryName"
        action-label="Editar"
        action-icon="pi-pencil"
        :to="{ name: 'admin-products-modify-form', params: { id: product.id } }"
      />
    </ProductSearchPanel>
  </AdminPage>
</template>
