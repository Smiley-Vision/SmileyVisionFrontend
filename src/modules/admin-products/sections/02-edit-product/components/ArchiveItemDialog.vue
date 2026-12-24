<script setup lang="ts">
import ArchiveConfirmDialog from '@/modules/admin-products/components/ArchiveConfirmDialog.vue'
import ArchiveConfirmNote from '@/modules/admin-products/components/ArchiveConfirmNote.vue'

defineProps<{
  productName: string
  sku: string
  /** What tells the item apart, e.g. "Color: Negro | Material: Metal". */
  detail: string
  /** No other item of the product is active. */
  isLastItem: boolean
  /** Edits that go away with the item. */
  hasUnsavedChanges: boolean
  isSubmitting: boolean
}>()

const visible = defineModel<boolean>('visible', { required: true })

defineEmits<{
  confirm: []
}>()

const ROWS = [{ label: 'Ítems', value: 1 }]
</script>

<template>
  <ArchiveConfirmDialog
    v-model:visible="visible"
    action="archive"
    title="Archivar ítem individual"
    summary-title="Se archivará"
    :rows="ROWS"
    confirm-label="Archivar 1 ítem"
    :is-submitting="isSubmitting"
    @confirm="$emit('confirm')"
  >
    ¿Está seguro de que quiere archivar
    <strong>{{ detail ? `${productName} · ${detail}` : productName }}</strong> (SKU {{ sku }})?
    Dejará de mostrarse en la tienda.

    <template #notes>
      <ArchiveConfirmNote v-if="hasUnsavedChanges" tone="warning">
        Hay cambios sin guardar en este ítem: se perderán al archivarlo.
      </ArchiveConfirmNote>
      <ArchiveConfirmNote v-if="isLastItem" tone="warning">
        Es el único ítem activo de <strong>{{ productName }}</strong
        >: el producto seguirá en la tienda, pero como no disponible. Si quiere retirarlo por
        completo, archive el producto base.
      </ArchiveConfirmNote>
      <ArchiveConfirmNote tone="info">
        Podrá consultarlo y recuperarlo en <strong>Archivados → Productos</strong>.
      </ArchiveConfirmNote>
    </template>
  </ArchiveConfirmDialog>
</template>
