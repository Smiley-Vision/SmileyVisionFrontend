import smileyApi from '@/modules/core/api/smileyApi'

export interface ProductArchivePreview {
  /** Active items, which would be archived along with the product. */
  items_count: number
  /** Items that already are archived. */
  archived_items_count: number
}

export async function getProductArchivePreviewService(productId: number) {
  return (await smileyApi.get<{ data: ProductArchivePreview }>(`/products/${productId}/archive`))
    .data.data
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
