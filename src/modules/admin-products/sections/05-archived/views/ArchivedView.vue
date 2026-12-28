<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

import HelpIconButton from '@/modules/admin-products/components/HelpIconButton.vue'
import AdminPage from '@/modules/core/components/AdminPage.vue'

import ArchivedEntityCard from '../components/ArchivedEntityCard.vue'
import ArchivedHelpDialog from '../components/ArchivedHelpDialog.vue'
import { useArchiveSummary } from '../composables/useArchiveSummary'
import { useArchivedHelp } from '../composables/useArchivedHelp'

interface EntityCard {
  label: string
  description: string
  icon: string
  count: number | null
  countDetail: string
  to: RouteLocationRaw
}

const { isHelpVisible } = useArchivedHelp()
const { summary, isLoading, hasError, load } = useArchiveSummary()

const plural = (count: number | undefined, singular: string, pluralForm: string) =>
  count === 1 ? singular : pluralForm

const cards = computed<EntityCard[]>(() => {
  const counts = summary.value
  const productsTotal = counts && counts.products + counts.items
  const total =
    counts && counts.products + counts.items + counts.variation_options + counts.suppliers

  return [
    {
      label: 'Todos',
      description: 'Vista general, sin duplicados',
      icon: 'pi-clone',
      count: total,
      countDetail: plural(total ?? 0, 'entidad', 'entidades'),
      to: { name: 'admin-products-archived-all' },
    },
    {
      label: 'Productos',
      description: 'Productos base e ítems individuales',
      icon: 'pi-box',
      count: productsTotal,
      countDetail: `${counts?.products} base · ${counts?.items} ${plural(counts?.items, 'ítem', 'ítems')}`,
      to: { name: 'admin-products-archived-products' },
    },
    {
      label: 'Atributos',
      description: 'Valores archivados e ítems afectados',
      icon: 'pi-tag',
      count: counts && counts.variation_options,
      countDetail: plural(counts?.variation_options, 'valor', 'valores'),
      to: { name: 'admin-products-archived-attributes' },
    },
    {
      label: 'Proveedores',
      description: 'Proveedores y productos afectados',
      icon: 'pi-truck',
      count: counts && counts.suppliers,
      countDetail: plural(counts?.suppliers, 'proveedor', 'proveedores'),
      to: { name: 'admin-products-archived-suppliers' },
    },
  ]
})
</script>

<template>
  <AdminPage
    title="Archivados"
    description="Consulta y recuperación centralizada de entidades archivadas."
    :breadcrumbs="[
      { label: 'Administración de productos', to: { name: 'admin-products' } },
      { label: 'Archivados' },
    ]"
  >
    <template #title-append>
      <HelpIconButton label="Ayuda sobre archivados" @click="isHelpVisible = true" />
    </template>

    <div
      v-if="hasError"
      class="flex flex-col items-center gap-y-4 rounded-2xl border border-red-100 bg-red-50 px-6 py-6 text-center"
    >
      <p class="font-semibold text-red-700">No se pudo cargar el número de elementos archivados.</p>
      <Button label="Reintentar" icon="pi pi-refresh" severity="secondary" @click="load" />
    </div>

    <ul class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <li v-for="card in cards" :key="card.label">
        <ArchivedEntityCard v-bind="card" :loading="isLoading" />
      </li>
    </ul>

    <ArchivedHelpDialog v-model:visible="isHelpVisible" />
  </AdminPage>
</template>
