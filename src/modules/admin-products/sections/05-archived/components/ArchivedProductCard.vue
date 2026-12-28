<script setup lang="ts">
import { formatDate } from '@/modules/core/utils/formatDate'

import { useArchivedProductItems } from '../composables/useArchivedProductItems'
import type { ArchivedProduct } from '../interfaces/Archive'
import { archivedItemName, productBlockers } from '../utils/archive'
import ArchiveReasonTags from './ArchiveReasonTags.vue'
import ArchivedCard from './ArchivedCard.vue'

const props = defineProps<{
  product: ArchivedProduct
}>()

defineEmits<{
  recover: []
}>()

const { items, total, isLoading, hasError, hasMore, loadMore } = useArchivedProductItems(
  props.product.id,
)

/** The items are only requested the first time the card is expanded. */
function onExpand() {
  if (total.value === null && props.product.archived_items_count > 0) void loadMore()
}
</script>

<template>
  <ArchivedCard
    :name="product.name"
    :reasons="product.reasons"
    :blockers="productBlockers(product)"
    @expand="onExpand"
    @recover="$emit('recover')"
  >
    <dl class="flex flex-wrap gap-x-6 gap-y-1 text-sm">
      <div class="flex gap-x-1.5">
        <dt>Categoría:</dt>
        <dd class="font-bold text-sky-800">{{ product.category.name }}</dd>
      </div>
      <div class="flex gap-x-1.5">
        <dt>Proveedor:</dt>
        <dd class="font-bold text-sky-800">{{ product.supplier.name }}</dd>
      </div>
      <div class="flex gap-x-1.5">
        <dt>Archivado el:</dt>
        <dd class="font-bold text-sky-800">{{ formatDate(product.archived_at) }}</dd>
      </div>
      <div class="flex gap-x-1.5">
        <dt>Ítems afectados:</dt>
        <dd class="font-bold text-sky-800">{{ product.archived_items_count }}</dd>
      </div>
    </dl>

    <section v-if="product.archived_items_count > 0" class="flex flex-col gap-y-2">
      <h4 class="text-sm font-bold text-sky-800">Ítems relacionados</h4>

      <ul v-if="items.length" class="flex flex-col gap-y-2">
        <li
          v-for="item in items"
          :key="item.id"
          class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border border-sky-100 bg-white px-4 py-3"
        >
          <span class="flex min-w-0 flex-wrap items-baseline gap-x-3">
            <span class="text-sky-900">{{ archivedItemName(item) }}</span>
            <span class="break-all text-sm text-slate-500">SKU {{ item.SKU }}</span>
          </span>
          <ArchiveReasonTags :reasons="item.reasons" />
        </li>
      </ul>

      <Skeleton v-if="isLoading" height="2.75rem" border-radius="0.5rem" />
      <p v-else-if="hasError" class="text-sm text-red-700">
        No se pudieron cargar los ítems.
        <button type="button" class="font-bold underline" @click="loadMore">Reintentar</button>
      </p>
      <button
        v-else-if="hasMore"
        type="button"
        class="self-start text-sm font-bold text-sky-700 hover:underline"
        @click="loadMore"
      >
        Ver más ítems ({{ items.length }} de {{ total }})
      </button>
    </section>
  </ArchivedCard>
</template>
