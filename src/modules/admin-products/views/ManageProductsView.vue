<script setup lang="ts">
import AdminPage from '@/modules/core/components/AdminPage.vue'

import AdminProductActionIcon, {
  type AdminProductActionVariant,
} from '../components/AdminProductActionIcon.vue'

interface HubSection {
  label: string
  description: string
  icon: AdminProductActionVariant
  /** The section's entry route. Without one the card is shown as "Próximamente". */
  routeName?: string
  isNew?: boolean
}

/**
 * Entry point of the admin's product management. One card per section under `sections/`, in
 * the same order as the folders. The grid takes up to three cards per row, so new sections
 * (Sucursales) only need an entry here.
 */
const sections: HubSection[] = [
  {
    label: 'Crear producto',
    description: 'Registre productos nuevos con sus variantes, series de mica y existencias.',
    icon: 'create',
    routeName: 'admin-products-create',
  },
  {
    label: 'Editar producto',
    description: 'Busque un producto y actualice su información, imágenes y artículos.',
    icon: 'modify',
    routeName: 'admin-products-modify',
  },
  {
    label: 'Inventario',
    description: 'Consulte y ajuste la disponibilidad de cada artículo por sucursal.',
    icon: 'availability',
    routeName: 'admin-products-availability',
  },
  {
    label: 'Atributos y proveedores',
    description: 'Administre los catálogos de variaciones y los proveedores de los productos.',
    icon: 'attributes',
    routeName: 'admin-products-attributes-suppliers',
  },
  {
    label: 'Archivados',
    description: 'Consulte los productos, ítems, valores de atributo y proveedores archivados.',
    icon: 'archived',
    routeName: 'admin-products-archived',
  },
]
</script>

<template>
  <AdminPage
    title="Administración de productos"
    description="Elija la acción que desea realizar sobre los productos del catálogo."
  >
    <!-- Sections -->
    <ul class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="section in sections" :key="section.label">
        <component
          :is="section.routeName ? 'RouterLink' : 'div'"
          :to="section.routeName ? { name: section.routeName } : undefined"
          :aria-disabled="section.routeName ? undefined : 'true'"
          class="group relative flex h-full flex-col gap-y-5 rounded-2xl border border-sky-100 bg-white p-6 shadow-sm transition duration-200"
          :class="
            section.routeName
              ? 'hover:-translate-y-1 hover:border-sky-300 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600'
              : 'cursor-not-allowed opacity-75'
          "
        >
          <span
            v-if="!section.routeName"
            class="absolute right-5 top-5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500"
          >
            Próximamente
          </span>
          <span
            v-else-if="section.isNew"
            class="absolute right-5 top-5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700"
          >
            Nuevo
          </span>

          <div
            class="size-20 rounded-2xl bg-sky-50 p-3 transition duration-200 group-hover:bg-sky-100 lg:size-24"
          >
            <AdminProductActionIcon :variant="section.icon" />
          </div>

          <div class="flex flex-col gap-y-2">
            <h2 class="text-xl font-bold text-sky-800 lg:text-2xl">{{ section.label }}</h2>
            <p class="text-sm leading-6 text-slate-600 md:text-base">{{ section.description }}</p>
          </div>

          <span
            v-if="section.routeName"
            class="mt-auto flex items-center gap-x-2 text-sm font-bold text-sky-700"
          >
            Ir a la sección
            <i
              class="pi pi-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
        </component>
      </li>
    </ul>
  </AdminPage>
</template>
