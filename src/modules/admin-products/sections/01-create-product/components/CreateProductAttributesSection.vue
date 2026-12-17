<script setup lang="ts">
import { FormField } from '@primevue/forms'
import Message from 'primevue/message'
import MultiSelect from 'primevue/multiselect'
import Select from 'primevue/select'

import type { Variation } from '@/modules/admin-products/interfaces/Variation'

import { attributeFieldName } from '../utils/productAttributes'

/** One required field per attribute the selected category has. */
defineProps<{
  variations: Variation[]
  multiple: boolean
}>()
</script>

<template>
  <section class="flex flex-col gap-4">
    <h3 class="text-xl font-bold text-sky-800">Atributos</h3>

    <div class="grid md:grid-cols-2 grid-cols-1 gap-4">
      <FormField
        v-for="variation in variations"
        :key="variation.id"
        v-slot="$field"
        :name="attributeFieldName(variation.id)"
        class="flex min-w-0 flex-col gap-1"
      >
        <label :id="`${attributeFieldName(variation.id)}_label`" class="font-medium text-sky-700">{{
          variation.name
        }}</label>
        <MultiSelect
          v-if="multiple"
          :options="variation.variation_options"
          option-label="value"
          option-value="id"
          display="chip"
          placeholder="Selecciona uno o más valores"
          :aria-labelledby="`${attributeFieldName(variation.id)}_label`"
          fluid
        />
        <Select
          v-else
          :options="variation.variation_options"
          option-label="value"
          option-value="id"
          placeholder="Selecciona un valor"
          :aria-labelledby="`${attributeFieldName(variation.id)}_label`"
          fluid
        />
        <Message v-if="$field.invalid" severity="error" size="small">{{
          $field.error?.message
        }}</Message>
      </FormField>
    </div>
  </section>
</template>
