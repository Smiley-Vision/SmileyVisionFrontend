<script setup lang="ts">
import { formatDate } from '@/modules/core/utils/formatDate'

import type { ArchivedSupplier } from '../interfaces/Archive'
import { getArchivedItemsService, getArchivedProductsService } from '../services/archiveService'
import { INDIVIDUALLY, reasonsAfterProduct, reasonsAfterSupplier } from '../utils/archive'
import AffectedItemRow from './AffectedItemRow.vue'
import AffectedList from './AffectedList.vue'
import ArchivedCard from './ArchivedCard.vue'
import RecoveryOutcomeTag from './RecoveryOutcomeTag.vue'

/**
 * Supplier archived in a category. Its products list their items with what recovering the
 * supplier would do to them, unless the product itself would stay archived.
 */
defineProps<{
  archived: ArchivedSupplier
}>()

defineEmits<{
  recover: []
}>()
</script>

<template>
  <ArchivedCard
    :name="archived.supplier.name"
    :category="archived.category.name"
    :reasons="INDIVIDUALLY"
    :blockers="[]"
    @recover="$emit('recover')"
  >
    <dl class="flex flex-wrap gap-x-6 gap-y-1 text-sm">
      <div class="flex gap-x-1.5">
        <dt>Archivado el:</dt>
        <dd class="font-bold text-sky-800">{{ formatDate(archived.archived_at) }}</dd>
      </div>
      <div class="flex gap-x-1.5">
        <dt>Productos base afectados:</dt>
        <dd class="font-bold text-sky-800">{{ archived.affected_products_count }}</dd>
      </div>
      <div class="flex gap-x-1.5">
        <dt>Ítems afectados:</dt>
        <dd class="font-bold text-sky-800">{{ archived.affected_items_count }}</dd>
      </div>
    </dl>

    <AffectedList
      v-if="archived.affected_products_count > 0"
      v-slot="{ entry: product }"
      :fetch-page="getArchivedProductsService"
      :params="{
        supplier_id: archived.supplier.id,
        category_id: archived.category.id,
        reason: 'supplier',
      }"
      noun="productos"
    >
      <section class="flex flex-col gap-y-2 pb-2">
        <h4 class="font-bold text-sky-800">{{ product.name }}</h4>

        <div v-if="reasonsAfterSupplier(product).length">
          <RecoveryOutcomeTag :remaining-reasons="reasonsAfterSupplier(product)" />
        </div>
        <p v-else-if="product.archived_items_count === 0" class="text-sm italic text-slate-500">
          Sin ítems archivados.
        </p>
        <AffectedList
          v-else
          v-slot="{ entry: item }"
          :fetch-page="getArchivedItemsService"
          :params="{ product_id: product.id }"
          noun="ítems"
        >
          <AffectedItemRow :item="item" :remaining-reasons="reasonsAfterProduct(item)" />
        </AffectedList>
      </section>
    </AffectedList>
  </ArchivedCard>
</template>
