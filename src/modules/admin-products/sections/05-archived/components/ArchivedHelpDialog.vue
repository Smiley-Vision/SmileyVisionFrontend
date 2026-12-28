<script setup lang="ts">
/** Help of the section (RF-PROD-008). */
const visible = defineModel<boolean>('visible', { required: true })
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
    :pt="{ root: { 'aria-label': 'Sobre Archivados' }, content: { class: '!p-0' } }"
  >
    <div class="flex flex-col gap-y-6 p-6 sm:p-8">
      <h2 class="flex items-center gap-x-3 text-2xl font-bold text-sky-800">
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-sky-600 text-sky-600"
          aria-hidden="true"
        >
          <i class="pi pi-info text-sm font-bold" />
        </span>
        Sobre Archivados
      </h2>

      <ol class="help-steps flex flex-col gap-y-4 text-base leading-7 text-slate-600">
        <li>
          Aquí se reúne todo lo archivado:
          <strong>productos base, ítems, valores de atributo y proveedores</strong>. Nada se borra.
        </li>
        <li>
          Cada entidad muestra sus <strong>motivos de archivado</strong>. Los ítems y los productos
          base pueden tener varios a la vez.
        </li>
        <li>
          Solo se recupera manualmente lo que tiene como único motivo
          <strong>“Archivado individualmente”</strong>. Lo demás vuelve al recuperar su origen.
        </li>
        <li>
          Antes de recuperar, el diálogo indica
          <strong>cuántos elementos volverán</strong> y cuáles seguirán archivados.
        </li>
      </ol>

      <Button label="Entendido" fluid @click="visible = false" />
    </div>
  </Dialog>
</template>

<style scoped>
.help-steps {
  counter-reset: step;
}

.help-steps > li {
  @apply relative pl-11;
  counter-increment: step;
}

.help-steps > li::before {
  @apply absolute left-0 top-0 flex size-7 items-center justify-center rounded-full bg-sky-600 text-sm font-bold text-white;
  content: counter(step);
}
</style>
