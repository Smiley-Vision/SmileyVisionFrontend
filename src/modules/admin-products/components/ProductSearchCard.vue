<script setup lang="ts">
import { type RouteLocationRaw, RouterLink } from 'vue-router'

import type { Product } from '@/modules/admin-products/interfaces/Product'

/**
 * A product card for `ProductSearchPanel`. With `to` it renders as a link; without it, as a
 * button whose `click` the parent listens to. `actionLabel` names what picking it does.
 */
defineProps<{
  product: Product
  actionLabel: string
  actionIcon?: string
  categoryName?: string
  to?: RouteLocationRaw
}>()

const backendUrl = import.meta.env.VITE_BACKEND_BASE
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    class="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
  >
    <div class="flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-50 p-5">
      <img
        :src="`${backendUrl}/storage/${product.image_path}`"
        :alt="product.name"
        loading="lazy"
        class="size-full object-contain object-center mix-blend-multiply transition duration-300 group-hover:scale-105"
      />
    </div>

    <div class="flex flex-1 flex-col gap-y-1 px-4 pb-4 pt-3">
      <span v-if="categoryName" class="text-xs font-bold uppercase tracking-wide text-slate-400">
        {{ categoryName }}
      </span>
      <span class="line-clamp-2 font-semibold leading-snug text-sky-800">{{ product.name }}</span>
      <span
        class="mt-auto flex items-center gap-x-2 pt-3 text-xs font-bold sm:text-sm text-sky-600 transition group-hover:text-sky-800"
      >
        <i v-if="actionIcon" :class="['pi', actionIcon, 'text-xs']" aria-hidden="true" />
        {{ actionLabel }}
      </span>
    </div>
  </component>
</template>
