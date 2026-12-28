import type { RouteRecordRaw } from 'vue-router'

// Every route name here must keep the `admin-products-` prefix: the global guard in
// router/index.ts requires an authenticated admin for any route whose name starts with `admin`.

const ManageProductsView = () => import('@/modules/admin-products/views/ManageProductsView.vue')

// 01 · Create product
const CreateProductView = () =>
  import('@/modules/admin-products/sections/01-create-product/views/CreateProductView.vue')
const CreateLensBatchView = () =>
  import('@/modules/admin-products/sections/01-create-product/views/CreateLensBatchView.vue')

// 02 · Edit product
const EditProductSearchView = () =>
  import('@/modules/admin-products/sections/02-edit-product/views/EditProductSearchView.vue')
const EditProductView = () =>
  import('@/modules/admin-products/sections/02-edit-product/views/EditProductView.vue')

// 03 · Manage inventory
const InventorySearchView = () =>
  import('@/modules/admin-products/sections/03-manage-inventory/views/InventorySearchView.vue')
const ProductInventoryView = () =>
  import('@/modules/admin-products/sections/03-manage-inventory/views/ProductInventoryView.vue')

// 04 · Attributes and suppliers
const AttributesSuppliersView = () =>
  import('@/modules/admin-products/sections/04-attributes-suppliers/views/AttributesSuppliersView.vue')

// 05 · Archived
const ArchivedView = () =>
  import('@/modules/admin-products/sections/05-archived/views/ArchivedView.vue')
const ArchivedProductsView = () =>
  import('@/modules/admin-products/sections/05-archived/views/ArchivedProductsView.vue')
const ArchivedAttributesView = () =>
  import('@/modules/admin-products/sections/05-archived/views/ArchivedAttributesView.vue')
const ArchivedSuppliersView = () =>
  import('@/modules/admin-products/sections/05-archived/views/ArchivedSuppliersView.vue')
const ArchivedAllView = () =>
  import('@/modules/admin-products/sections/05-archived/views/ArchivedAllView.vue')

export const adminProductsRoutes: RouteRecordRaw[] = [
  {
    path: '/admin/products',
    name: 'admin-products',
    component: ManageProductsView,
  },

  // 01 · Create product
  {
    path: '/admin/products/create',
    name: 'admin-products-create',
    component: CreateProductView,
  },
  {
    path: '/admin/products/create/lenses-batch',
    name: 'admin-products-create-lenses-batch',
    component: CreateLensBatchView,
  },

  // 02 · Edit product
  {
    path: '/admin/products/modify',
    name: 'admin-products-modify',
    component: EditProductSearchView,
    // Links from when products were edited in a dialog: `?edit=<id>`
    beforeEnter: ({ query }) =>
      query.edit
        ? { name: 'admin-products-modify-form', params: { id: String(query.edit) }, replace: true }
        : true,
  },
  // `?pestana=variantes` picks that tab
  {
    path: '/admin/products/modify/:id',
    name: 'admin-products-modify-form',
    component: EditProductView,
  },

  // 03 · Manage inventory
  {
    path: '/admin/products/availability',
    name: 'admin-products-availability',
    component: InventorySearchView,
  },
  {
    path: '/admin/products/availability/:id',
    name: 'admin-products-availability-form',
    component: ProductInventoryView,
  },

  // 04 · Attributes and suppliers (`?categoria=equipos|armazones|micas` picks the tab)
  {
    path: '/admin/products/attributes-suppliers',
    name: 'admin-products-attributes-suppliers',
    component: AttributesSuppliersView,
  },

  // 05 · Archived
  {
    path: '/admin/products/archived',
    name: 'admin-products-archived',
    component: ArchivedView,
  },
  // The filters and the page of every list live in the query; `?pestana=items` picks that tab
  {
    path: '/admin/products/archived/products',
    name: 'admin-products-archived-products',
    component: ArchivedProductsView,
  },
  {
    path: '/admin/products/archived/attributes',
    name: 'admin-products-archived-attributes',
    component: ArchivedAttributesView,
  },
  {
    path: '/admin/products/archived/suppliers',
    name: 'admin-products-archived-suppliers',
    component: ArchivedSuppliersView,
  },
  {
    path: '/admin/products/archived/all',
    name: 'admin-products-archived-all',
    component: ArchivedAllView,
  },
]
