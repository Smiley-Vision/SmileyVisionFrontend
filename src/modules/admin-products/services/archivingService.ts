import smileyApi from '@/modules/core/api/smileyApi'

/** What archiving a base product or an attribute value would do to its items. */
export interface ItemsArchivePreview {
  /** Active items, which would be archived along with it. */
  items_count: number
  /** Items that already are archived. */
  archived_items_count: number
}

/** What archiving a supplier in a category would do to its products there and their items. */
export interface SupplierArchivePreview extends ItemsArchivePreview {
  products_count: number
  archived_products_count: number
}

/** Products and items archived, or recovered, along with a supplier. */
export interface SupplierCascade {
  products_count: number
  items_count: number
}

export async function getProductArchivePreviewService(productId: number) {
  return (await smileyApi.get<{ data: ItemsArchivePreview }>(`/products/${productId}/archive`)).data
    .data
}

/** Archives the product and its items; answers how many of these were archived. */
export async function archiveProductService(productId: number) {
  return (await smileyApi.post<{ data: { items_count: number } }>(`/products/${productId}/archive`))
    .data.data
}

export async function archiveItemService(itemId: number) {
  await smileyApi.post(`/product-items/${itemId}/archive`)
}

/** Recovers the product and answers how many of its items came back with it. */
export async function recoverProductService(productId: number) {
  return (await smileyApi.post<{ data: { items_count: number } }>(`/products/${productId}/recover`))
    .data.data
}

export async function recoverItemService(itemId: number) {
  await smileyApi.post(`/product-items/${itemId}/recover`)
}

export async function getValueArchivePreviewService(optionId: number) {
  return (
    await smileyApi.get<{ data: ItemsArchivePreview }>(`/variations/options/${optionId}/archive`)
  ).data.data
}

/** Archives the attribute value and its items; answers how many of these were archived. */
export async function archiveValueService(optionId: number) {
  return (
    await smileyApi.post<{ data: { items_count: number } }>(
      `/variations/options/${optionId}/archive`,
    )
  ).data.data
}

/** Recovers the attribute value and answers how many of its items came back with it. */
export async function recoverValueService(optionId: number) {
  return (
    await smileyApi.post<{ data: { items_count: number } }>(
      `/variations/options/${optionId}/recover`,
    )
  ).data.data
}

/** Suppliers are archived per category. */
const supplierUrl = (categoryId: number, supplierId: number) =>
  `/categories/${categoryId}/suppliers/${supplierId}`

export async function getSupplierArchivePreviewService(categoryId: number, supplierId: number) {
  return (
    await smileyApi.get<{ data: SupplierArchivePreview }>(
      `${supplierUrl(categoryId, supplierId)}/archive`,
    )
  ).data.data
}

/** Archives the supplier with its products and their items; answers how many were archived. */
export async function archiveSupplierService(categoryId: number, supplierId: number) {
  return (
    await smileyApi.post<{ data: SupplierCascade }>(
      `${supplierUrl(categoryId, supplierId)}/archive`,
    )
  ).data.data
}

/** Recovers the supplier and answers how many products and items came back with it. */
export async function recoverSupplierService(categoryId: number, supplierId: number) {
  return (
    await smileyApi.post<{ data: SupplierCascade }>(
      `${supplierUrl(categoryId, supplierId)}/recover`,
    )
  ).data.data
}
