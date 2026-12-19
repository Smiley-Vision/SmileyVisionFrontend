<script setup lang="ts">
import { watch } from 'vue'

import type { Variation } from '@/modules/admin-products/interfaces/Variation'

import { MAX_ATTRIBUTE_NAME_LENGTH, useNewAttributeForm } from '../composables/useNewAttributeForm'
import { ATTRIBUTE_TYPE_OPTIONS } from '../utils/attributeType'
import type { CategoryOption } from '../utils/categoryDots'
import CategorySelect from './CategorySelect.vue'
import ValueRowsEditor from './ValueRowsEditor.vue'

/** "Nuevo atributo" form (RF-ATR-003): name, category, type and its initial values. */
const visible = defineModel<boolean>('visible', { required: true })

const props = defineProps<{
  categories: CategoryOption[]
  /** Category being viewed; the form opens set to it. */
  defaultCategoryId: number | null
  attributesOf: (categoryId: number) => Variation[]
  categoryNameOf: (categoryId: number) => string
}>()

const emit = defineEmits<{
  created: [attribute: Variation]
}>()

const { name, categoryId, valueType, nameError, isSubmitting, canSubmit, values, reset, submit } =
  useNewAttributeForm({
    attributesOf: (id) => props.attributesOf(id),
    categoryNameOf: (id) => props.categoryNameOf(id),
  })
const { rows, rowErrors, listError, add, remove, update } = values

// Every opening starts clean (CA-8), on the category in view (CA-3).
watch(visible, (isVisible) => {
  if (isVisible) reset(props.defaultCategoryId)
})

async function onSubmit() {
  const attribute = await submit()
  if (!attribute) return

  emit('created', attribute)
  visible.value = false
}
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    dismissable-mask
    :draggable="false"
    :style="{ width: '34rem' }"
    :breakpoints="{ '640px': '92vw' }"
  >
    <template #header>
      <h2 class="text-2xl font-bold text-sky-800">Nuevo atributo</h2>
    </template>

    <form class="flex flex-col gap-y-5" novalidate @submit.prevent="onSubmit">
      <div class="flex flex-col gap-y-2">
        <label for="new-attribute-name" class="font-bold text-sky-800">Nombre</label>
        <InputText
          id="new-attribute-name"
          v-model="name"
          placeholder="Ej. Peso (kg)"
          :maxlength="MAX_ATTRIBUTE_NAME_LENGTH"
          :invalid="!!nameError"
          :disabled="isSubmitting"
          autocomplete="off"
          fluid
        />
        <Message v-if="nameError" severity="error" size="small" variant="simple">
          {{ nameError }}
        </Message>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="flex min-w-0 flex-col gap-y-2">
          <span id="new-attribute-category" class="font-bold text-sky-800">Categoría</span>
          <CategorySelect
            v-model="categoryId"
            :options="categories"
            labelled-by="new-attribute-category"
            :disabled="isSubmitting"
          />
        </div>
        <div class="flex min-w-0 flex-col gap-y-2">
          <span id="new-attribute-type" class="font-bold text-sky-800">Tipo</span>
          <Select
            v-model="valueType"
            :options="ATTRIBUTE_TYPE_OPTIONS"
            option-label="label"
            option-value="value"
            aria-labelledby="new-attribute-type"
            :disabled="isSubmitting"
            fluid
          />
        </div>
      </div>

      <fieldset class="flex flex-col gap-y-3">
        <legend class="mb-3 font-bold text-sky-800">Valores</legend>
        <p v-if="valueType === 'decimal'" class="-mt-1 text-sm text-slate-500">
          Solo números, con signo y punto decimal opcionales (p. ej. 18, -0.25).
        </p>
        <ValueRowsEditor
          :rows="rows"
          :errors="rowErrors"
          :numeric="valueType === 'decimal'"
          :disabled="isSubmitting"
          @add="add"
          @remove="remove"
          @update="update"
        />
        <Message v-if="listError" severity="error" size="small" variant="simple">
          {{ listError }}
        </Message>
      </fieldset>

      <Button
        type="submit"
        label="Aceptar"
        :disabled="!canSubmit"
        :loading="isSubmitting"
        fluid
        class="mt-1"
      />
    </form>
  </Dialog>
</template>
