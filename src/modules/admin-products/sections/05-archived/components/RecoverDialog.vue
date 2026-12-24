<script setup lang="ts">
import { computed } from 'vue'

import ArchiveConfirmDialog from '@/modules/admin-products/components/ArchiveConfirmDialog.vue'
import ArchiveConfirmNote from '@/modules/admin-products/components/ArchiveConfirmNote.vue'
import { itemsLabel } from '@/modules/admin-products/utils/countLabel'

import { useRecovery } from '../composables/useRecovery'
import type { ArchivedEntity } from '../interfaces/Archive'
import { archivedItemName, reasonsAfterProduct } from '../utils/archive'

/** Confirms and does the recovery of `target` (RF-PROD-011, RF-PROD-013); null closes it. */
const target = defineModel<ArchivedEntity | null>('target', { required: true })

const emit = defineEmits<{
  recovered: []
}>()

const { isOpen, shown, preview, isSubmitting, confirm } = useRecovery(target, () =>
  emit('recovered'),
)

const itemsCount = computed(() => preview.value?.items_count ?? 0)
const keptCount = computed(() => preview.value?.kept_items_count ?? 0)
const unnamedKeptCount = computed(() => keptCount.value - (preview.value?.kept_items.length ?? 0))

const productRows = computed(() => [
  { label: 'Se recuperará', value: `1 producto base · ${itemsLabel(itemsCount.value)}` },
  {
    label: keptCount.value === 1 ? 'Seguirá archivado' : 'Seguirán archivados',
    hint: '(otro motivo)',
    value: itemsLabel(keptCount.value),
  },
])

const productConfirmLabel = computed(() =>
  itemsCount.value
    ? `Recuperar 1 producto base y ${itemsLabel(itemsCount.value)}`
    : 'Recuperar 1 producto base',
)

/** An item is only recovered by hand while its product is active: otherwise it is a reason. */
const ITEM_ROWS = [
  { label: 'Se recuperará', value: '1 ítem' },
  { label: 'Producto base', value: 'Activo', isStatus: true },
]
</script>

<template>
  <ArchiveConfirmDialog
    v-if="shown?.type === 'product'"
    v-model:visible="isOpen"
    action="recover"
    title="Recuperar producto base"
    summary-title="Resumen"
    :rows="productRows"
    :confirm-label="productConfirmLabel"
    :is-loading="!preview"
    :is-submitting="isSubmitting"
    @confirm="confirm"
  >
    ¿Está seguro de que quiere recuperar <strong>{{ shown.entity.name }}</strong
    >? Volverá a estar disponible en la tienda junto con sus ítems cuyo único motivo de archivado
    sea “Producto base archivado”.

    <template #notes>
      <ArchiveConfirmNote v-if="preview?.kept_items.length" tone="warning">
        <ul class="flex flex-col gap-y-1">
          <li v-for="item in preview.kept_items" :key="item.id">
            <strong>{{ archivedItemName(item) }}</strong> (SKU {{ item.SKU }}) seguirá archivado:
            {{ reasonsAfterProduct(item).join('; ') }}.
          </li>
          <li v-if="unnamedKeptCount">Y {{ itemsLabel(unnamedKeptCount) }} más.</li>
        </ul>
      </ArchiveConfirmNote>
    </template>
  </ArchiveConfirmDialog>

  <ArchiveConfirmDialog
    v-else-if="shown?.type === 'item'"
    v-model:visible="isOpen"
    action="recover"
    title="Recuperar ítem individual"
    summary-title="Resumen"
    :rows="ITEM_ROWS"
    confirm-label="Recuperar ítem"
    :is-submitting="isSubmitting"
    @confirm="confirm"
  >
    ¿Está seguro de que quiere recuperar <strong>{{ archivedItemName(shown.entity) }}</strong> (SKU
    {{ shown.entity.SKU }})? Se podrá consultar de nuevo en la tienda a partir de su producto base
    <strong>{{ shown.entity.product.name }}</strong
    >.
  </ArchiveConfirmDialog>
</template>
