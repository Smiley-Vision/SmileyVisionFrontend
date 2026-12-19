<script setup lang="ts">
import type { Supplier } from '@/modules/admin-products/interfaces/Supplier'

/** Details of a supplier: name, category and related products. "Archivar" is not wired yet. */
defineProps<{
  supplier: Supplier | null
  categoryName: string
}>()

const emit = defineEmits<{
  close: []
}>()
</script>

<template>
  <Dialog
    :visible="supplier !== null"
    modal
    dismissable-mask
    :draggable="false"
    :style="{ width: '34rem' }"
    :breakpoints="{ '640px': '92vw' }"
    @update:visible="!$event && emit('close')"
  >
    <template #header>
      <h2 class="text-2xl font-bold text-sky-800">Detalles del proveedor</h2>
    </template>

    <div v-if="supplier" class="flex flex-col gap-y-5">
      <dl class="flex flex-wrap gap-x-12 gap-y-5">
        <div>
          <dt class="font-bold text-sky-800">Nombre</dt>
          <dd class="mt-1 text-slate-700">{{ supplier.name }}</dd>
        </div>
        <div>
          <dt class="font-bold text-sky-800">Categoría</dt>
          <dd class="mt-1 text-slate-700">{{ categoryName }}</dd>
        </div>
        <div class="flex w-full items-center justify-between rounded-xl bg-sky-50 px-5 py-4">
          <dt class="font-bold text-sky-800">Productos relacionados</dt>
          <dd class="text-lg text-sky-800">{{ supplier.products_count ?? '—' }}</dd>
        </div>
      </dl>

      <Button label="Archivar" icon="pi pi-inbox" severity="danger" fluid />
    </div>
  </Dialog>
</template>
