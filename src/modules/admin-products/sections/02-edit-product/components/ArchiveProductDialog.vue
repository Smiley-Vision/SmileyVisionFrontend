<script setup lang="ts">
import { computed } from 'vue'

import ArchiveConfirmDialog from '@/modules/admin-products/components/ArchiveConfirmDialog.vue'
import ArchiveConfirmNote from '@/modules/admin-products/components/ArchiveConfirmNote.vue'
import type { ProductArchivePreview } from '@/modules/admin-products/services/archivingService'
import { itemsLabel } from '@/modules/admin-products/utils/countLabel'

const props = defineProps<{
  productName: string
  preview: ProductArchivePreview | null
  /** In the items, which are archived too. */
  hasUnsavedChanges: boolean
  isSubmitting: boolean
}>()

const visible = defineModel<boolean>('visible', { required: true })

defineEmits<{
  confirm: []
}>()

const itemsCount = computed(() => props.preview?.items_count ?? 0)

const rows = computed(() => [
  { label: 'Producto base', value: 1 },
  { label: 'Ítems relacionados', value: itemsCount.value },
])

const confirmLabel = computed(() =>
  itemsCount.value
    ? `Archivar 1 producto y ${itemsLabel(itemsCount.value)}`
    : 'Archivar 1 producto',
)
</script>

<template>
  <ArchiveConfirmDialog
    v-model:visible="visible"
    action="archive"
    title="Archivar producto base"
    summary-title="Se archivará"
    :rows="rows"
    :confirm-label="confirmLabel"
    :is-loading="!preview"
    :is-submitting="isSubmitting"
    @confirm="$emit('confirm')"
  >
    ¿Está seguro de que quiere archivar <strong>{{ productName }}</strong
    >? Dejará de mostrarse en la tienda junto con todos sus ítems.

    <template #notes>
      <ArchiveConfirmNote v-if="hasUnsavedChanges" tone="warning">
        Hay cambios sin guardar en sus variantes: se perderán al archivar.
      </ArchiveConfirmNote>
      <ArchiveConfirmNote tone="info">
        Podrá consultarlos y recuperarlos en <strong>Archivados → Productos</strong>.
        <template v-if="preview?.archived_items_count">
          {{
            preview.archived_items_count === 1
              ? 'Otro ítem ya estaba archivado y conservará su motivo.'
              : `Otros ${itemsLabel(preview.archived_items_count)} ya estaban archivados y conservarán sus motivos.`
          }}
        </template>
      </ArchiveConfirmNote>
    </template>
  </ArchiveConfirmDialog>
</template>
