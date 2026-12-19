<script setup lang="ts">
import { ref, watch } from 'vue'

/** Two-step help of the section (RF-ATR-002): "Sobre atributos", then "Sobre proveedores". */
const visible = defineModel<boolean>('visible', { required: true })

const steps = [
  {
    title: 'Sobre atributos',
    paragraphs: [
      'Dé clic en un atributo para ver sus detalles y valores; puede añadir valores para el atributo desde ahí. Dé clic en el botón "+ Nuevo atributo" para añadir un nuevo atributo junto con sus valores iniciales.',
      'Si decide archivar un valor particular de un atributo, los ítems que hagan uso de él serán archivados igualmente. El diálogo de confirmación le dirá cuántos ítems se verán afectados antes de proceder.',
    ],
  },
  {
    title: 'Sobre proveedores',
    paragraphs: [
      'Dé clic en un proveedor para ver sus detalles y cuántos productos están relacionados con él. Dé clic en el botón "+ Nuevo proveedor" para añadir un nuevo proveedor.',
      'Si decide archivar un proveedor, los productos relacionados a él, así como los ítems relacionados a los mismos, serán archivados igualmente. El diálogo de confirmación le dirá cuántos se verán afectados antes de proceder.',
    ],
  },
]

const step = ref(0)

// Always open on the first step.
watch(visible, (isVisible) => {
  if (isVisible) step.value = 0
})
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    dismissable-mask
    :draggable="false"
    :show-header="false"
    :style="{ width: '40rem' }"
    :breakpoints="{ '640px': '92vw' }"
    :pt="{ content: { class: '!p-0' } }"
  >
    <div class="flex flex-col gap-y-6 p-6 sm:p-8">
      <h2 class="text-2xl font-bold text-sky-800">
        {{ steps[step].title }}
      </h2>

      <div class="flex flex-col gap-y-4 text-base leading-7 text-slate-600">
        <p v-for="paragraph in steps[step].paragraphs" :key="paragraph">{{ paragraph }}</p>
      </div>

      <div class="mt-2 flex items-center justify-between gap-4">
        <Button
          v-if="step > 0"
          label="Anterior"
          icon="pi pi-arrow-left"
          severity="secondary"
          variant="outlined"
          class="min-w-36"
          @click="step -= 1"
        />

        <div class="flex gap-x-1.5" :class="{ 'order-first': step === 0 }" aria-hidden="true">
          <span
            v-for="(_, index) in steps"
            :key="index"
            class="h-1 w-8 rounded-full transition-colors"
            :class="index === step ? 'bg-sky-600' : 'bg-slate-200'"
          />
        </div>
        <span class="sr-only">Paso {{ step + 1 }} de {{ steps.length }}</span>

        <Button
          v-if="step < steps.length - 1"
          label="Siguiente"
          icon="pi pi-arrow-right"
          icon-pos="right"
          class="min-w-36"
          @click="step += 1"
        />
        <Button
          v-else
          label="Entendido"
          icon="pi pi-check"
          class="min-w-36"
          @click="visible = false"
        />
      </div>
    </div>
  </Dialog>
</template>
