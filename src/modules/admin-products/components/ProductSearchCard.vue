<script setup lang="ts">
import { type RouteLocationRaw, RouterLink } from 'vue-router'

import type { Product } from '@/modules/admin-products/interfaces/Product'

/**
 * A product card for `ProductSearchPanel`. With `to` it renders as a link; without it, as a
 * button whose `click` the parent listens to.
 */
defineProps<{
  product: Product
  to?: RouteLocationRaw
}>()

const backendUrl = import.meta.env.VITE_BACKEND_BASE
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    class="group flex w-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-md transition duration-200 hover:-translate-y-1 hover:shadow-lg"
  >
    <div
      class="flex aspect-square min-h-0 items-center justify-center overflow-hidden bg-white p-4"
    >
      <img
        :src="`${backendUrl}/storage/${product.image_path}`"
        :alt="product.name"
        class="size-full object-contain object-center transition duration-200"
      />
    </div>
    <div class="border-t border-slate-100 px-4 py-3 text-left">
      <div class="line-clamp-1 font-semibold text-sky-800">{{ product.name }}</div>
    </div>
  </component>
</template>
