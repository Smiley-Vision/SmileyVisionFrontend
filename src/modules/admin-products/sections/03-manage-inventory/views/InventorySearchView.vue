<script setup lang="ts">
import ProductSearchCard from '@/modules/admin-products/components/ProductSearchCard.vue'
import ProductSearchPanel from '@/modules/admin-products/components/ProductSearchPanel.vue'
import AdminPage from '@/modules/core/components/AdminPage.vue'
</script>

<template>
  <AdminPage
    title="Inventario"
    description="Seleccione un producto para consultar y ajustar la disponibilidad de sus artículos en cada sucursal."
    :breadcrumbs="[
      { label: 'Administración de productos', to: { name: 'admin-products' } },
      { label: 'Inventario' },
    ]"
  >
    <ProductSearchPanel v-slot="{ product, categoryName }">
      <ProductSearchCard
        :product="product"
        :category-name="categoryName"
        action-label="Ver inventario"
        action-icon="pi-box"
        :to="{ name: 'admin-products-availability-form', params: { id: product.id } }"
      />
    </ProductSearchPanel>
  </AdminPage>
</template>
