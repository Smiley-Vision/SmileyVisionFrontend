<script setup lang="ts">
import type { ProductItem } from '@/modules/admin-products/interfaces/ProductItem'
import type { LensSeries } from '@/modules/core/utils/productApiAdapters'

/**
 * Grid of a product's items (or lens series) to pick one from. Each section adds its own
 * details to the cards through the `series` and `item` slots.
 */
defineProps<{
  isLensProduct: boolean
  lensSeries: LensSeries<ProductItem>[]
  productItems: ProductItem[]
  selectedLensSeriesKey: string | null
  selectedProductItemId: number | null
  fallbackImagePath: string
}>()

defineEmits<{
  selectLensSeries: [key: string]
  selectProductItem: [itemId: number]
}>()

defineSlots<{
  series(props: { series: LensSeries<ProductItem> }): unknown
  item(props: { item: ProductItem }): unknown
}>()

const backendUrl = import.meta.env.VITE_BACKEND_BASE

function cardClass(isSelected: boolean) {
  return [
    isSelected ? 'border-sky-600 bg-sky-50' : 'border-slate-200 bg-white hover:border-sky-300',
    'flex min-h-28 gap-3 rounded-xl border-2 p-3 text-left transition',
  ]
}
</script>

<template>
  <div v-if="isLensProduct" class="grid gap-3 md:grid-cols-2">
    <button
      v-for="series in lensSeries"
      :key="series.key"
      type="button"
      :class="cardClass(selectedLensSeriesKey === series.key)"
      @click="$emit('selectLensSeries', series.key)"
    >
      <img
        :src="`${backendUrl}/storage/${series.image_url || fallbackImagePath}`"
        :alt="series.label"
        class="h-20 w-20 shrink-0 rounded-lg border border-slate-200 bg-white object-contain object-center"
      />
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="font-bold text-sky-800">{{ series.label }}</span>
        <slot name="series" :series="series" />
      </span>
    </button>
  </div>

  <div v-else class="grid gap-3 md:grid-cols-2">
    <button
      v-for="item in productItems"
      :key="item.id"
      type="button"
      :class="cardClass(selectedProductItemId === item.id)"
      @click="$emit('selectProductItem', item.id)"
    >
      <img
        :src="`${backendUrl}/storage/${item.image_path || fallbackImagePath}`"
        alt="Variante"
        class="h-20 w-20 shrink-0 rounded-lg border border-slate-200 bg-white object-contain object-center"
      />
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="font-bold text-sky-800">{{ item.SKU }}</span>
        <slot name="item" :item="item" />
      </span>
    </button>
  </div>
</template>
