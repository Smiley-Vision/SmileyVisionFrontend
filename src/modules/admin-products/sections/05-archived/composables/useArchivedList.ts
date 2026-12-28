import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import type {
  ArchiveListParams,
  PaginatedResponse,
  PaginationMeta,
} from '../services/archiveService'

const SEARCH_DEBOUNCE_MS = 300

export type FilterValue = string | number | null

/** A selector of the list, keyed by its name in the URL. */
export interface ArchivedListFilter {
  /** The query param the backend expects. */
  param: string
  /** The filter's value, or null when what the URL holds isn't valid. */
  parse: (raw: string) => FilterValue
}

export function parseId(raw: string) {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

export function parseOneOf(values: readonly string[]) {
  return (raw: string) => (values.includes(raw) ? raw : null)
}

/**
 * A searchable, filterable and paginated list of archived entities. Search (`?buscar=`), filters
 * and page (`?pagina=`) live in the URL, so they survive a reload and other views can link to a
 * filtered list.
 */
export function useArchivedList<T, K extends string>(
  fetchPage: (params: ArchiveListParams) => Promise<PaginatedResponse<T>>,
  filterDefinitions: Record<K, ArchivedListFilter>,
) {
  const route = useRoute()
  const router = useRouter()
  const notify = useAppToast()

  const filterKeys = Object.keys(filterDefinitions) as K[]

  const entries = shallowRef<T[]>([])
  const pagination = ref<PaginationMeta | null>(null)
  const isLoading = ref(true)
  const hasError = ref(false)

  function readQuery(key: string) {
    const raw = route.query[key]
    return typeof raw === 'string' ? raw : ''
  }

  const appliedSearch = computed(() => readQuery('buscar').trim())

  const filters = computed(
    () =>
      Object.fromEntries(
        filterKeys.map((key) => [key, filterDefinitions[key].parse(readQuery(key))]),
      ) as Record<K, FilterValue>,
  )

  const hasFilters = computed(
    () => appliedSearch.value !== '' || filterKeys.some((key) => filters.value[key] !== null),
  )

  const params = computed<ArchiveListParams>(() => {
    const result: ArchiveListParams = { page: parseId(readQuery('pagina')) ?? 1 }
    if (appliedSearch.value) result.query = appliedSearch.value

    for (const key of filterKeys) {
      const value = filters.value[key]
      if (value !== null) result[filterDefinitions[key].param] = value
    }

    return result
  })

  let latestRequest = 0

  /** Only the latest request counts, so a slow response can't replace a newer one. */
  async function load() {
    latestRequest += 1
    const request = latestRequest

    isLoading.value = true
    hasError.value = false

    try {
      const response = await fetchPage(params.value)
      if (request !== latestRequest) return

      // The page may be gone, e.g. after recovering the only entity it had.
      if (Number(params.value.page) > response.meta.last_page) {
        setPage(response.meta.last_page)
        return
      }

      entries.value = response.data
      pagination.value = response.meta
    } catch (error) {
      if (request !== latestRequest) return

      entries.value = []
      pagination.value = null
      hasError.value = true
      notify(
        'error',
        'No se pudieron cargar los archivados',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      if (request === latestRequest) isLoading.value = false
    }
  }

  // After the DOM update: when the URL changes because this list is going away (another tab or
  // view), it is unmounted by then and makes no request.
  watch(() => JSON.stringify(params.value), load, { immediate: true, flush: 'post' })

  /** Any change other than the page itself goes back to the first page. */
  function updateQuery(changes: Record<string, FilterValue>) {
    const query = { ...route.query, pagina: undefined }

    return router.replace({
      query: {
        ...query,
        ...Object.fromEntries(
          Object.entries(changes).map(([key, value]) => [
            key,
            value === null || value === '' ? undefined : String(value),
          ]),
        ),
      },
    })
  }

  // What's typed in the search box, applied after a pause.
  const search = ref(appliedSearch.value)
  let debounceTimer: ReturnType<typeof setTimeout> | undefined

  function setSearch(value: string) {
    search.value = value
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => updateQuery({ buscar: value.trim() }), SEARCH_DEBOUNCE_MS)
  }

  // The search also changes from outside the box, e.g. through a link to a filtered list.
  watch(appliedSearch, (value) => {
    if (value !== search.value.trim()) search.value = value
  })

  onUnmounted(() => clearTimeout(debounceTimer))

  function setFilter(key: K, value: FilterValue) {
    void updateQuery({ [key]: value })
  }

  function setPage(page: number) {
    void updateQuery({ pagina: page === 1 ? null : page })
  }

  function clearFilters() {
    clearTimeout(debounceTimer)
    search.value = ''
    void updateQuery(Object.fromEntries(['buscar', ...filterKeys].map((key) => [key, null])))
  }

  return {
    entries,
    pagination,
    isLoading,
    hasError,
    load,
    search,
    setSearch,
    filters,
    setFilter,
    hasFilters,
    clearFilters,
    setPage,
  }
}
