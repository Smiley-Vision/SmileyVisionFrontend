<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ArchiveConfirmNote from '@/modules/admin-products/components/ArchiveConfirmNote.vue'
import SectionTabs from '@/modules/admin-products/components/SectionTabs.vue'
import AdminPage, { type AdminBreadcrumb } from '@/modules/core/components/AdminPage.vue'
import Spinner from '@/modules/core/components/Spinner.vue'
import UnsavedChangesDialog from '@/modules/core/components/UnsavedChangesDialog.vue'
import { useUnsavedChanges } from '@/modules/core/composables/useUnsavedChanges'

import ArchiveProductSection from '../components/ArchiveProductSection.vue'
import EditProductForm from '../components/EditProductForm.vue'
import EditProductItemsPanel from '../components/EditProductItemsPanel.vue'
import { useEditProduct } from '../composables/useEditProduct'

/** Edits a product: its information and, in another tab (`?pestana=variantes`), its items. */
type Tab = 'info' | 'items'

const route = useRoute()
const router = useRouter()
const productId = Number(route.params.id)

const {
  product,
  isLoading,
  isSubmitting,
  hasError,
  revision,
  loadProduct,
  submitUpdate,
  setArchived,
} = useEditProduct(productId)

const activeTab = computed<Tab>(() => (route.query.pestana === 'variantes' ? 'items' : 'info'))

/** The items are only loaded once their tab is seen; then the panel stays. */
const wasItemsTabSeen = ref(false)
watch(activeTab, (tab) => (wasItemsTabSeen.value ||= tab === 'items'), { immediate: true })

const isInfoDirty = ref(false)
const isItemsDirty = ref(false)
const isDirty = computed(() => isInfoDirty.value || isItemsDirty.value)
const { isAsking, askDiscard, answer } = useUnsavedChanges(isDirty)

const tabs = computed(() => [
  { key: 'info' as const, label: 'Información', hasUnsavedChanges: isInfoDirty.value },
  { key: 'items' as const, label: 'Variantes', hasUnsavedChanges: isItemsDirty.value },
])

function selectTab(tab: Tab) {
  void router.replace({ query: tab === 'items' ? { pestana: 'variantes' } : {} })
}

const title = computed(() => product.value?.name ?? 'Editar producto')

/** The list as it was left, with its search and page, when coming from it. */
const listPath = router.resolve({ name: 'admin-products-modify' }).path
const previousPath = window.history.state?.back
const listLink =
  typeof previousPath === 'string' && previousPath.split('?')[0] === listPath
    ? previousPath
    : listPath

const breadcrumbs = computed<AdminBreadcrumb[]>(() => [
  { label: 'Administración de productos', to: { name: 'admin-products' } },
  { label: 'Editar producto', to: listLink },
  { label: product.value?.name ?? 'Producto' },
])

onMounted(() => {
  // The router keeps the scroll of the list, which may be long.
  window.scrollTo(0, 0)
  void loadProduct()
})
</script>

<template>
  <AdminPage :title="title" :breadcrumbs="breadcrumbs">
    <Spinner :is-loading="isLoading" text="Cargando..." />

    <div v-if="!isLoading && hasError" class="flex flex-col items-center gap-y-3 py-24 text-center">
      <div class="flex size-20 items-center justify-center rounded-full bg-red-50 text-red-500">
        <i class="pi pi-exclamation-triangle" style="font-size: 2.5rem"></i>
      </div>
      <div class="text-2xl font-semibold text-sky-800">No se pudo cargar el producto</div>
    </div>

    <template v-else-if="product">
      <ArchiveConfirmNote v-if="product.is_archived" tone="warning">
        Este producto está archivado y no se muestra en la tienda. Puede recuperarlo desde
        <RouterLink
          :to="{ name: 'admin-products-archived-products', query: { buscar: product.name } }"
          class="font-bold underline"
          >Archivados → Productos</RouterLink
        >.
      </ArchiveConfirmNote>

      <SectionTabs
        :tabs="tabs"
        :active="activeTab"
        aria-label="Edición del producto"
        @select="selectTab"
      />

      <!-- Both panels stay, so switching tabs keeps what is being edited. -->
      <div v-show="activeTab === 'info'" role="tabpanel" class="flex flex-col gap-y-6">
        <EditProductForm
          v-model:is-dirty="isInfoDirty"
          :product="product"
          :is-submitting="isSubmitting"
          @save="submitUpdate"
        />
        <ArchiveProductSection
          :product="product"
          :has-unsaved-changes="isItemsDirty"
          @archived="setArchived(true)"
          @undone="setArchived(false)"
        />
      </div>

      <div v-show="activeTab === 'items'" role="tabpanel">
        <EditProductItemsPanel
          v-if="wasItemsTabSeen"
          :key="revision"
          v-model:is-dirty="isItemsDirty"
          :product-id="productId"
          :ask-discard="askDiscard"
        />
      </div>
    </template>
  </AdminPage>

  <UnsavedChangesDialog :visible="isAsking" @answer="answer" />
</template>
