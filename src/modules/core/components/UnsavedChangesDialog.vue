<script setup lang="ts">
/** Question of `useUnsavedChanges`. Closing it in any other way means to keep editing. */
defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  answer: [discard: boolean]
}>()
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :draggable="false"
    :style="{ width: '28rem' }"
    :breakpoints="{ '640px': '92vw' }"
    @update:visible="!$event && emit('answer', false)"
  >
    <template #header>
      <h2 class="text-xl font-bold text-sky-800">Hay cambios sin guardar</h2>
    </template>

    <p class="leading-7 text-slate-600">Si continúa, los cambios que no ha guardado se perderán.</p>

    <template #footer>
      <Button
        label="Descartar cambios"
        severity="danger"
        variant="text"
        @click="emit('answer', true)"
      />
      <Button label="Seguir editando" autofocus @click="emit('answer', false)" />
    </template>
  </Dialog>
</template>
