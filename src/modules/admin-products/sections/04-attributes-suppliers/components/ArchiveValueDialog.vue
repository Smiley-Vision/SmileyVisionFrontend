<script setup lang="ts">
import { computed } from 'vue'

import ArchiveConfirmDialog from '@/modules/admin-products/components/ArchiveConfirmDialog.vue'
import ArchiveConfirmNote from '@/modules/admin-products/components/ArchiveConfirmNote.vue'
import type { ItemsArchivePreview } from '@/modules/admin-products/services/archivingService'
import { alreadyArchivedLabel, itemsLabel } from '@/modules/admin-products/utils/countLabel'

const props = defineProps<{
  /** "[attribute]: [value]". */
  valueName: string
  categoryName: string
  preview: ItemsArchivePreview | null
  isSubmitting: boolean
}>()

const visible = defineModel<boolean>('visible', { required: true })

defineEmits<{
  confirm: []
}>()

const itemsCount = computed(() => props.preview?.items_count ?? 0)

const rows = computed(() => [
  { label: 'Valor de atributo', value: 1 },
  { label: 'Ítems relacionados', value: itemsCount.value },
])

const confirmLabel = computed(() =>
  itemsCount.value ? `Archivar 1 valor y ${itemsLabel(itemsCount.value)}` : 'Archivar 1 valor',
)
</script>

<template>
  <ArchiveConfirmDialog
    v-model:visible="visible"
    action="archive"
    title="Archivar valor de atributo"
    summary-title="Se archivará"
    :rows="rows"
    :confirm-label="confirmLabel"
    :is-loading="!preview"
    :is-submitting="isSubmitting"
    @confirm="$emit('confirm')"
  >
    ¿Está seguro de que quiere archivar <strong>{{ valueName }}</strong> ({{ categoryName }})? No se
    podrá usar en productos nuevos, y los ítems que lo tienen dejarán de mostrarse en la tienda.

    <template #notes>
      <ArchiveConfirmNote tone="info">
        Podrá consultarlo y recuperarlo en <strong>Archivados → Atributos</strong>.
        <template v-if="preview?.archived_items_count">
          {{ alreadyArchivedLabel(preview.archived_items_count) }}
        </template>
      </ArchiveConfirmNote>
    </template>
  </ArchiveConfirmDialog>
</template>
