<script setup lang="ts">
import { FormField } from '@primevue/forms'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import { computed, inject } from 'vue'

import ImagePickerButton from '@/modules/admin-products/components/ImagePickerButton.vue'
import type { Variation } from '@/modules/admin-products/interfaces/Variation'

import { useFrameVariants } from '../composables/useFrameVariants'
import { attributeFieldName } from '../utils/productAttributes'

interface PrimeVueFormFieldState {
  value: unknown
}

interface PrimeVueFormInstance {
  getFieldState: (field: string) => PrimeVueFormFieldState | undefined
}

const props = defineProps<{
  variations: Variation[]
  baseImagePreviewUrl: string | null
}>()

const pcForm = inject<PrimeVueFormInstance>('$pcForm')

const variationsRef = computed(() => props.variations)
const skuPrefix = computed(() => (pcForm?.getFieldState('sku_prefix')?.value as string) ?? '')
const selectedOptionIds = computed(() =>
  Object.fromEntries(
    props.variations.map(({ id }) => [
      id,
      (pcForm?.getFieldState(attributeFieldName(id))?.value as number[] | null | undefined) ?? [],
    ]),
  ),
)

const {
  proposals,
  combinations,
  removedCount,
  rows,
  removeCombination,
  restoreCombinations,
  setVariantImage,
  clearVariantImage,
  validateRows,
} = useFrameVariants(variationsRef, selectedOptionIds, skuPrefix)

defineExpose({ combinations, rows, validateRows })
</script>

<template>
  <div class="flex flex-col gap-5">
    <FormField v-slot="$field" name="sku_prefix" class="flex max-w-xs flex-col gap-1">
      <label for="sku_prefix" class="font-medium text-sky-700">Prefijo SKU</label>
      <InputText id="sku_prefix" fluid />
      <Message v-if="$field.invalid" severity="error" size="small">{{
        $field.error?.message
      }}</Message>
    </FormField>

    <div v-if="proposals.length > 0" class="rounded-xl border border-sky-200 bg-sky-50 p-4">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div class="font-bold text-sky-800">
          Variantes a crear: {{ combinations.length }}
          <span v-if="removedCount > 0" class="font-medium text-slate-600"
            >de {{ proposals.length }} posibles</span
          >
        </div>
        <button
          v-if="removedCount > 0"
          type="button"
          class="text-sm font-semibold text-sky-700 underline"
          @click="restoreCombinations"
        >
          Restaurar quitadas ({{ removedCount }})
        </button>
      </div>
      <div class="flex flex-col gap-3">
        <div
          v-for="combination in combinations"
          :key="combination.key"
          class="grid items-center gap-3 rounded-lg border border-sky-100 bg-white p-3 md:grid-cols-[8rem_1fr_10rem_8rem_auto]"
        >
          <div class="font-bold text-sky-800">{{ combination.sku }}</div>
          <div class="font-medium text-slate-600">
            {{ combination.options.map((option) => option.value).join(' / ') }}
          </div>
          <InputNumber
            v-model="rows[combination.key].price"
            mode="currency"
            currency="MXN"
            locale="es-MX"
            :min="0"
            placeholder="Precio"
            fluid
          />
          <div class="flex flex-col items-center gap-1">
            <ImagePickerButton
              size="sm"
              :preview-url="rows[combination.key].previewUrl ?? baseImagePreviewUrl"
              @select="(file) => setVariantImage(combination.key, file)"
            />
            <button
              v-if="rows[combination.key].previewUrl"
              type="button"
              class="text-xs font-semibold text-sky-700 underline"
              @click="clearVariantImage(combination.key)"
            >
              Usar imagen del producto
            </button>
          </div>
          <button
            type="button"
            class="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
            :disabled="combinations.length <= 1"
            :aria-label="`Quitar variante ${combination.sku}`"
            @click="removeCombination(combination.key)"
          >
            Quitar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
