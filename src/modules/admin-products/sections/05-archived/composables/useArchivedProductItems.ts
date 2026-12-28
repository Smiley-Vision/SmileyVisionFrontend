import { computed, ref, shallowRef } from 'vue'

import type { ArchivedItem } from '../interfaces/Archive'
import { getArchivedItemsService } from '../services/archiveService'

/**
 * Archived items of one product, loaded in parts: a lens product can have hundreds of them.
 */
export function useArchivedProductItems(productId: number) {
  const items = shallowRef<ArchivedItem[]>([])
  const total = ref<number | null>(null)
  const isLoading = ref(false)
  const hasError = ref(false)

  let nextPage = 1

  const hasMore = computed(() => total.value !== null && items.value.length < total.value)

  async function loadMore() {
    if (isLoading.value) return

    isLoading.value = true
    hasError.value = false

    try {
      const response = await getArchivedItemsService({ product_id: productId, page: nextPage })
      items.value = [...items.value, ...response.data]
      total.value = response.meta.total
      nextPage += 1
    } catch {
      hasError.value = true
    } finally {
      isLoading.value = false
    }
  }

  return { items, total, isLoading, hasError, hasMore, loadMore }
}
