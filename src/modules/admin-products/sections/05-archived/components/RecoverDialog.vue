<script setup lang="ts">
import { computed } from 'vue'

import ArchiveConfirmDialog from '@/modules/admin-products/components/ArchiveConfirmDialog.vue'
import { itemsLabel, productsLabel } from '@/modules/admin-products/utils/countLabel'

import { useRecovery } from '../composables/useRecovery'
import type { ArchivedEntity } from '../interfaces/Archive'
import {
  archivedItemName,
  archivedValueName,
  reasonsAfterProduct,
  reasonsAfterValue,
} from '../utils/archive'
import KeptItemsNote from './KeptItemsNote.vue'

/**
 * Confirms and does the recovery of `target` (RF-PROD-011, RF-PROD-013, RF-ATR-012, RF-ATR-014);
 * null closes it.
 */
const target = defineModel<ArchivedEntity | null>('target', { required: true })

const emit = defineEmits<{
  recovered: []
}>()

const { isOpen, shown, itemsPreview, supplierPreview, isSubmitting, confirm } = useRecovery(
  target,
  () => emit('recovered'),
)

const itemsCount = computed(() => itemsPreview.value?.items_count ?? 0)

function summaryRows(recovered: string, kept: string, keptCount: number) {
  return [
    { label: 'Se recuperará', value: recovered },
    {
      label: keptCount === 1 ? 'Seguirá archivado' : 'Seguirán archivados',
      hint: '(otro motivo)',
      value: kept,
    },
  ]
}

function itemsRows(recovered: string) {
  const keptCount = itemsPreview.value?.kept_items_count ?? 0
  return summaryRows(
    `${recovered} · ${itemsLabel(itemsCount.value)}`,
    itemsLabel(keptCount),
    keptCount,
  )
}

const productRows = computed(() => itemsRows('1 producto base'))
const valueRows = computed(() => itemsRows('1 valor'))

const supplierRows = computed(() => {
  const {
    products_count = 0,
    items_count = 0,
    kept_products_count = 0,
    kept_items_count = 0,
  } = supplierPreview.value ?? {}

  return summaryRows(
    `1 proveedor · ${productsLabel(products_count)} · ${itemsLabel(items_count)}`,
    `${productsLabel(kept_products_count)} · ${itemsLabel(kept_items_count)}`,
    kept_products_count + kept_items_count,
  )
})

const productConfirmLabel = computed(() =>
  itemsCount.value
    ? `Recuperar 1 producto base y ${itemsLabel(itemsCount.value)}`
    : 'Recuperar 1 producto base',
)

const valueConfirmLabel = computed(() =>
  itemsCount.value ? `Recuperar valor y ${itemsLabel(itemsCount.value)}` : 'Recuperar valor',
)

const valueId = computed(() =>
  shown.value?.type === 'variation_option' ? shown.value.entity.id : 0,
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
    :is-loading="!itemsPreview"
    :is-submitting="isSubmitting"
    @confirm="confirm"
  >
    ¿Está seguro de que quiere recuperar <strong>{{ shown.entity.name }}</strong
    >? Volverá a estar disponible en la tienda junto con sus ítems cuyo único motivo de archivado
    sea “Producto base archivado”.

    <template #notes>
      <KeptItemsNote :preview="itemsPreview" :reasons-of="reasonsAfterProduct" />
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

  <ArchiveConfirmDialog
    v-else-if="shown?.type === 'variation_option'"
    v-model:visible="isOpen"
    action="recover"
    title="Recuperar valor de atributo"
    summary-title="Resumen"
    :rows="valueRows"
    :confirm-label="valueConfirmLabel"
    :is-loading="!itemsPreview"
    :is-submitting="isSubmitting"
    @confirm="confirm"
  >
    ¿Está seguro de que quiere recuperar <strong>{{ archivedValueName(shown.entity) }}</strong> ({{
      shown.entity.category.name
    }})? Se recuperarán los ítems cuyo único motivo de archivado sea este valor.

    <template #notes>
      <KeptItemsNote
        :preview="itemsPreview"
        :reasons-of="(item) => reasonsAfterValue(item, valueId)"
      />
    </template>
  </ArchiveConfirmDialog>

  <ArchiveConfirmDialog
    v-else-if="shown?.type === 'supplier'"
    v-model:visible="isOpen"
    action="recover"
    title="Recuperar proveedor"
    summary-title="Resumen"
    :rows="supplierRows"
    confirm-label="Recuperar proveedor"
    :is-loading="!supplierPreview"
    :is-submitting="isSubmitting"
    @confirm="confirm"
  >
    ¿Está seguro de que quiere recuperar <strong>{{ shown.entity.supplier.name }}</strong> ({{
      shown.entity.category.name
    }})? Se recuperarán los productos base cuyo único motivo de archivado sea este proveedor, y sus
    ítems cuyo único motivo sea “Producto base archivado”.
  </ArchiveConfirmDialog>
</template>
