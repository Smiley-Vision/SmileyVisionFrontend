<script setup lang="ts">
import vTooltip from 'primevue/tooltip'
import { computed, toRef } from 'vue'

import type { Variation } from '@/modules/admin-products/interfaces/Variation'

import { type AttributeValue, useArchiveValue } from '../composables/useArchiveValue'
import { useNewAttributeValues } from '../composables/useNewAttributeValues'
import { attributeTypeLabel } from '../utils/attributeType'
import ArchiveValueDialog from './ArchiveValueDialog.vue'
import ValueRowsEditor from './ValueRowsEditor.vue'

/**
 * Details of an attribute (RF-ATR-004): name, category, type and values. New values are written
 * below the current ones and saved with "Aceptar" (RF-ATR-005). Each current value can be archived
 * (RF-ATR-007), which can be undone even after closing the dialog.
 */
const props = defineProps<{
  attribute: Variation | null
  categoryName: string
}>()

const emit = defineEmits<{
  close: []
  updated: [attribute: Variation]
  valueArchived: [value: AttributeValue]
  valueRestored: [value: AttributeValue]
}>()

const attributeType = computed(() =>
  props.attribute ? attributeTypeLabel(props.attribute.value_type) : '',
)

const { values, isSubmitting, canAddValues, canSubmit, submit } = useNewAttributeValues(
  toRef(props, 'attribute'),
)
const { rows, rowErrors, listError, add, remove, update } = values

const {
  isOpen: isArchiveOpen,
  isSubmitting: isArchiving,
  target: archiveTarget,
  preview: archivePreview,
  open: openArchive,
  confirm: confirmArchive,
} = useArchiveValue(
  (value) => emit('valueArchived', value),
  (value) => emit('valueRestored', value),
)

async function onSubmit() {
  const updated = await submit()
  if (updated) emit('updated', updated)
}
</script>

<template>
  <Dialog
    :visible="attribute !== null"
    modal
    dismissable-mask
    :close-on-escape="!isArchiveOpen"
    :draggable="false"
    :style="{ width: '34rem' }"
    :breakpoints="{ '640px': '92vw' }"
    @update:visible="!$event && emit('close')"
  >
    <template #header>
      <h2 class="text-2xl font-bold text-sky-800">Detalles de atributo</h2>
    </template>

    <form v-if="attribute" class="flex flex-col gap-y-5" novalidate @submit.prevent="onSubmit">
      <dl class="grid grid-cols-2 gap-x-6 gap-y-5">
        <div class="col-span-2">
          <dt class="font-bold text-sky-800">Nombre</dt>
          <dd class="mt-1 text-slate-700">{{ attribute.name }}</dd>
        </div>
        <div>
          <dt class="font-bold text-sky-800">Categoría</dt>
          <dd class="mt-1 text-slate-700">{{ categoryName }}</dd>
        </div>
        <div>
          <dt class="font-bold text-sky-800">Tipo</dt>
          <dd class="mt-1 text-slate-700">{{ attributeType }}</dd>
        </div>
      </dl>

      <div class="flex flex-col gap-y-3">
        <h3 class="font-bold text-sky-800">
          Valores
          <span class="font-normal text-slate-500">({{ attribute.variation_options.length }})</span>
        </h3>

        <p
          v-if="attribute.variation_options.length === 0"
          class="rounded-xl bg-slate-50 px-4 py-3 text-sm italic text-slate-500"
        >
          Este atributo aún no tiene valores.
        </p>

        <ul v-else class="-mr-2 flex max-h-72 flex-col gap-y-2.5 overflow-y-auto pr-2">
          <li
            v-for="option in attribute.variation_options"
            :key="option.id"
            class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 py-2 pl-4 pr-2"
          >
            <span class="text-slate-700">{{ option.value }}</span>
            <button
              v-tooltip.left="'Archivar valor'"
              type="button"
              class="flex size-9 items-center justify-center rounded-lg bg-red-500 text-red-50 transition-colors hover:bg-red-600"
              :aria-label="`Archivar valor ${option.value}`"
              @click="openArchive({ attribute, option })"
            >
              <i class="pi pi-box" aria-hidden="true" />
            </button>
          </li>
        </ul>

        <template v-if="canAddValues">
          <h4 v-if="rows.length > 0" class="mt-2 text-sm font-bold text-sky-800">Nuevos valores</h4>
          <ValueRowsEditor
            :rows="rows"
            :errors="rowErrors"
            :numeric="attribute.value_type === 'decimal'"
            :disabled="isSubmitting"
            @add="add"
            @remove="remove"
            @update="update"
          />
          <Message v-if="listError" severity="error" size="small" variant="simple">
            {{ listError }}
          </Message>
        </template>

        <p
          v-else
          class="flex items-start gap-x-2.5 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-800"
        >
          <i class="pi pi-lock mt-0.5" aria-hidden="true" />
          Las medidas de esfera y cilindro son fijas: no se les pueden añadir valores.
        </p>
      </div>

      <Button
        v-if="canAddValues"
        type="submit"
        label="Aceptar"
        :disabled="!canSubmit"
        :loading="isSubmitting"
        fluid
        class="mt-1"
      />
    </form>
  </Dialog>

  <ArchiveValueDialog
    v-model:visible="isArchiveOpen"
    :value-name="
      archiveTarget ? `${archiveTarget.attribute.name}: ${archiveTarget.option.value}` : ''
    "
    :category-name="categoryName"
    :preview="archivePreview"
    :is-submitting="isArchiving"
    @confirm="confirmArchive"
  />
</template>
