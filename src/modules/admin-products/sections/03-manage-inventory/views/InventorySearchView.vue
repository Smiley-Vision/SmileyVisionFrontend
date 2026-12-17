<script setup lang="ts">
import ProductSearchCard from '@/modules/admin-products/components/ProductSearchCard.vue'
import ProductSearchPanel from '@/modules/admin-products/components/ProductSearchPanel.vue'
</script>

<template>
  <ProductSearchPanel v-slot="{ product }" title="Busque un producto para disponibilidad">
    <ProductSearchCard
      :product="product"
      :to="{ name: 'admin-products-availability-form', params: { id: product.id } }"
    />
  </ProductSearchPanel>
</template>
