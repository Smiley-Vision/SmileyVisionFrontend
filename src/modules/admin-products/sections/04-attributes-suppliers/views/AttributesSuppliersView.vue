<script setup lang="ts">
import { ref } from 'vue'

import HelpIconButton from '@/modules/admin-products/components/HelpIconButton.vue'
import type { Supplier } from '@/modules/admin-products/interfaces/Supplier'
import type { Variation } from '@/modules/admin-products/interfaces/Variation'
import AdminPage from '@/modules/core/components/AdminPage.vue'

import AttributeDetailsDialog from '../components/AttributeDetailsDialog.vue'
import AttributesSuppliersHelpDialog from '../components/AttributesSuppliersHelpDialog.vue'
import CatalogPanel from '../components/CatalogPanel.vue'
import NewAttributeDialog from '../components/NewAttributeDialog.vue'
import NewSupplierDialog from '../components/NewSupplierDialog.vue'
import SupplierDetailsDialog from '../components/SupplierDetailsDialog.vue'
import type { CategorySupplier } from '../composables/useArchiveSupplier'
import { useAttributesSuppliers } from '../composables/useAttributesSuppliers'
import { CATEGORY_DOT_CLASSES } from '../utils/categoryDots'

const {
  catalogs,
  activeSlug,
  activeCatalog,
  isLoading,
  hasError,
  load,
  categoryOptions,
  attributesOf,
  categoryNameOf,
  categoriesOfSupplier,
  addAttribute,
  replaceAttribute,
  removeValue,
  restoreValue,
  addSupplier,
  removeSupplier,
  restoreSupplier,
} = useAttributesSuppliers()

const isHelpVisible = ref(false)
const isNewAttributeVisible = ref(false)
const isNewSupplierVisible = ref(false)
const selectedAttribute = ref<Variation | null>(null)
const selectedSupplier = ref<Supplier | null>(null)

/** Keeps the details dialog open on the attribute, now with its new values. */
function onAttributeUpdated(attribute: Variation) {
  replaceAttribute(attribute)
  selectedAttribute.value = attribute
}

function onSupplierArchived(target: CategorySupplier) {
  selectedSupplier.value = null
  removeSupplier(target)
}

const plural = (count: number, singular: string, pluralForm: string) =>
  `${count} ${count === 1 ? singular : pluralForm}`

const attributeDetail = (attribute: Variation) =>
  plural(attribute.variation_options.length, 'valor', 'valores')

const supplierDetail = (supplier: Supplier) =>
  supplier.products_count === undefined
    ? ''
    : plural(supplier.products_count, 'producto', 'productos')
</script>

<template>
  <AdminPage
    title="Atributos y proveedores"
    description="Consulte los atributos de los ítems y los proveedores de cada categoría de productos."
    :breadcrumbs="[
      { label: 'Administración de productos', to: { name: 'admin-products' } },
      { label: 'Atributos y proveedores' },
    ]"
  >
    <template #title-append>
      <HelpIconButton label="Ayuda sobre atributos y proveedores" @click="isHelpVisible = true" />
    </template>

    <div
      v-if="hasError"
      class="flex flex-col items-center gap-y-4 rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center"
    >
      <p class="text-lg font-semibold text-red-700">
        No se pudieron cargar los atributos y proveedores.
      </p>
      <Button label="Reintentar" icon="pi pi-refresh" severity="secondary" @click="load" />
    </div>

    <template v-else>
      <!-- Categories -->
      <div
        role="tablist"
        aria-label="Categorías"
        class="flex gap-x-2 overflow-x-auto border-b-2 border-slate-200"
      >
        <template v-if="isLoading">
          <Skeleton v-for="n in 3" :key="n" width="10rem" height="2.75rem" class="mb-2" />
        </template>
        <button
          v-for="catalog in catalogs"
          v-else
          :key="catalog.slug"
          type="button"
          role="tab"
          :aria-selected="catalog.slug === activeSlug"
          class="-mb-0.5 flex shrink-0 items-center gap-x-3 border-b-[3px] px-5 py-3 text-lg font-bold transition-colors"
          :class="
            catalog.slug === activeSlug
              ? 'border-sky-600 text-sky-800'
              : 'border-transparent text-slate-500 hover:text-sky-700'
          "
          @click="activeSlug = catalog.slug"
        >
          <span
            class="size-2.5 rounded-full"
            :class="CATEGORY_DOT_CLASSES[catalog.slug]"
            aria-hidden="true"
          />
          {{ catalog.category.name }}
          <span
            class="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm font-semibold text-slate-600"
            :aria-label="`${catalog.attributes.length + catalog.suppliers.length} elementos`"
          >
            {{ catalog.attributes.length + catalog.suppliers.length }}
          </span>
        </button>
      </div>

      <!-- Attributes and suppliers of the active category -->
      <div role="tabpanel" class="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <CatalogPanel
          title="Atributos"
          :items="activeCatalog?.attributes ?? []"
          new-label="Nuevo atributo"
          search-placeholder="Buscar atributo..."
          items-noun="atributos"
          empty-text="No hay atributos registrados en esta categoría."
          :detail-of="attributeDetail"
          :loading="isLoading"
          @select="selectedAttribute = $event"
          @create="isNewAttributeVisible = true"
        />
        <CatalogPanel
          title="Proveedores"
          :items="activeCatalog?.suppliers ?? []"
          new-label="Nuevo proveedor"
          search-placeholder="Buscar proveedor..."
          items-noun="proveedores"
          empty-text="No hay proveedores registrados en esta categoría."
          :detail-of="supplierDetail"
          :loading="isLoading"
          @select="selectedSupplier = $event"
          @create="isNewSupplierVisible = true"
        />
      </div>
    </template>

    <AttributesSuppliersHelpDialog v-model:visible="isHelpVisible" />
    <AttributeDetailsDialog
      :attribute="selectedAttribute"
      :category-name="activeCatalog?.category.name ?? ''"
      @close="selectedAttribute = null"
      @updated="onAttributeUpdated"
      @value-archived="removeValue"
      @value-restored="restoreValue"
    />
    <SupplierDetailsDialog
      :supplier="selectedSupplier"
      :category="activeCatalog?.category ?? null"
      @close="selectedSupplier = null"
      @archived="onSupplierArchived"
      @restored="restoreSupplier"
    />
    <NewAttributeDialog
      v-model:visible="isNewAttributeVisible"
      :categories="categoryOptions"
      :default-category-id="activeCatalog?.category.id ?? null"
      :attributes-of="attributesOf"
      :category-name-of="categoryNameOf"
      @created="addAttribute"
    />
    <NewSupplierDialog
      v-model:visible="isNewSupplierVisible"
      :categories="categoryOptions"
      :default-category-id="activeCatalog?.category.id ?? null"
      :category-name-of="categoryNameOf"
      :categories-of-supplier="categoriesOfSupplier"
      @added="addSupplier"
    />
  </AdminPage>
</template>
