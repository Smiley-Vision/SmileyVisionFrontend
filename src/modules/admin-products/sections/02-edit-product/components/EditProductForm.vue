<script setup lang="ts">
import { Form, FormField, type FormSubmitEvent } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { computed, useTemplateRef, watchEffect } from 'vue'

import type { Product } from '@/modules/admin-products/interfaces/Product'

import { type UpdateProductFormValues, updateProductSchema } from '../schemas/updateProductSchema'

/** Name and description of a product. */
const props = defineProps<{
  product: Product
  isSubmitting: boolean
}>()

const isDirty = defineModel<boolean>('isDirty', { required: true })

const emit = defineEmits<{
  save: [values: UpdateProductFormValues]
}>()

const backendUrl = import.meta.env.VITE_BACKEND_BASE

const FIELDS = ['name', 'description'] as const

const resolver = zodResolver(updateProductSchema)
const initialValues = computed(() => ({
  name: props.product.name,
  description: props.product.description,
}))

const form = useTemplateRef<{ states: Partial<Record<string, { value: unknown }>> }>('form')

// PrimeVue's own `dirty` stays on after saving, or after undoing what was typed by hand.
watchEffect(() => {
  isDirty.value = FIELDS.some((field) => {
    const state = form.value?.states[field]
    return state !== undefined && String(state.value ?? '').trim() !== props.product[field].trim()
  })
})

function handleSubmit(event: FormSubmitEvent) {
  if (event.valid) emit('save', event.values as UpdateProductFormValues)
}
</script>

<template>
  <Form
    ref="form"
    class="flex flex-col gap-8 rounded-xl border border-slate-200 bg-white p-5 shadow-lg sm:p-8 md:flex-row"
    :resolver="resolver"
    :initial-values="initialValues"
    @submit="handleSubmit"
  >
    <img
      v-if="product.image_path"
      :src="`${backendUrl}/storage/${product.image_path}`"
      :alt="product.name"
      class="size-48 shrink-0 self-center rounded-2xl border-2 border-sky-400 bg-white object-contain object-center md:size-64 md:self-start"
    />

    <div class="flex min-w-0 flex-1 flex-col gap-6">
      <FormField v-slot="$field" name="name" class="flex w-full flex-col gap-1">
        <label for="name" class="font-medium text-sky-700">Nombre del producto</label>
        <InputText id="name" fluid />
        <Message v-if="$field.invalid" severity="error" size="small">{{
          $field.error?.message
        }}</Message>
      </FormField>

      <FormField v-slot="$field" name="description" class="flex w-full flex-col gap-1">
        <label for="description" class="font-medium text-sky-700">Descripción</label>
        <Textarea id="description" rows="6" fluid class="resize-none" />
        <Message v-if="$field.invalid" severity="error" size="small">{{
          $field.error?.message
        }}</Message>
      </FormField>

      <Button
        type="submit"
        label="Guardar cambios"
        class="sm:self-end"
        :loading="isSubmitting"
        :disabled="!isDirty"
      />
    </div>
  </Form>
</template>
