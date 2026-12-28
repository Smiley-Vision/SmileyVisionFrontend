<script setup lang="ts">
import { computed } from 'vue'

import ArchiveConfirmDialog from '@/modules/admin-products/components/ArchiveConfirmDialog.vue'
import ArchiveConfirmNote from '@/modules/admin-products/components/ArchiveConfirmNote.vue'
import type { SupplierArchivePreview } from '@/modules/admin-products/services/archivingService'
import {
  alreadyArchivedLabel,
  itemsLabel,
  productsLabel,
} from '@/modules/admin-products/utils/countLabel'

const props = defineProps<{
  supplierName: string
  categoryName: string
  preview: SupplierArchivePreview | null
  isSubmitting: boolean
}>()

const visible = defineModel<boolean>('visible', { required: true })

defineEmits<{
  confirm: []
}>()

const rows = computed(() => [
  { label: 'Proveedor', value: 1 },
  { label: 'Productos base', value: props.preview?.products_count ?? 0 },
  { label: 'Ítems relacionados', value: props.preview?.items_count ?? 0 },
])

const alreadyArchived = computed(() => {
  const { archived_products_count: products = 0, archived_items_count: items = 0 } =
    props.preview ?? {}

  if (products === 0) return items === 0 ? '' : alreadyArchivedLabel(items)

  const archived = items
    ? `${productsLabel(products)} y ${itemsLabel(items)}`
    : productsLabel(products)
  return `Ya había archivados ${archived}, que conservarán sus motivos.`
})
</script>

<template>
  <ArchiveConfirmDialog
    v-model:visible="visible"
    action="archive"
    title="Archivar proveedor"
    summary-title="Se archivará"
    :rows="rows"
    confirm-label="Archivar proveedor"
    :is-loading="!preview"
    :is-submitting="isSubmitting"
    @confirm="$emit('confirm')"
  >
    ¿Está seguro de que quiere archivar <strong>{{ supplierName }}</strong> en
    <strong>{{ categoryName }}</strong
    >? Sus productos de esta categoría dejarán de mostrarse en la tienda junto con todos sus ítems.

    <template #notes>
      <ArchiveConfirmNote tone="info">
        Podrá consultarlo y recuperarlo en <strong>Archivados → Proveedores</strong>.
        {{ alreadyArchived }}
      </ArchiveConfirmNote>
    </template>
  </ArchiveConfirmDialog>
</template>
