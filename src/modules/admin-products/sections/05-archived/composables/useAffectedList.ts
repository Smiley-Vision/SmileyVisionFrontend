import { computed, onMounted, ref, shallowRef } from 'vue'

import type { ArchiveListParams, PaginatedResponse } from '../services/archiveService'

const PREVIEW_SIZE = 3
/** The most entries the backend sends per page. */
const PAGE_SIZE = 60

/**
 * What an archived entity affects: the first entries, and the rest on demand. The rest comes in
 * pages, since a lens product can have hundreds of items.
 */
export function useAffectedList<T>(
  fetchPage: (params: ArchiveListParams) => Promise<PaginatedResponse<T>>,
  params: ArchiveListParams,
) {
  const entries = shallowRef<T[]>([])
  const total = ref<number | null>(null)
  const isLoading = ref(false)
  const hasError = ref(false)

  const hasMore = computed(() => total.value !== null && entries.value.length < total.value)

  async function attempt(request: () => Promise<void>) {
    if (isLoading.value) return

    isLoading.value = true
    hasError.value = false

    try {
      await request()
    } catch {
      hasError.value = true
    } finally {
      isLoading.value = false
    }
  }

  async function loadPreview() {
    await attempt(async () => {
      const response = await fetchPage({ ...params, per_page: PREVIEW_SIZE })
      entries.value = response.data
      total.value = response.meta.total
    })
  }

  async function loadAll() {
    await attempt(async () => {
      const loaded: T[] = []
      let lastPage = 1

      for (let page = 1; page <= lastPage; page += 1) {
        const response = await fetchPage({ ...params, per_page: PAGE_SIZE, page })
        loaded.push(...response.data)
        lastPage = response.meta.last_page
        entries.value = [...loaded]
        total.value = response.meta.total
      }
    })
  }

  /** After an error: whatever was being loaded. */
  function retry() {
    return total.value === null ? loadPreview() : loadAll()
  }

  onMounted(loadPreview)

  return { entries, total, isLoading, hasError, hasMore, loadAll, retry }
}
