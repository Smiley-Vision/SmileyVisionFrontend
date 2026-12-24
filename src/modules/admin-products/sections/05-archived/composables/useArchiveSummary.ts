import { onMounted, ref } from 'vue'

import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import type { ArchiveSummary } from '../interfaces/Archive'
import { getArchiveSummaryService } from '../services/archiveService'

/** How many archived elements there are of each entity. */
export function useArchiveSummary() {
  const notify = useAppToast()

  const summary = ref<ArchiveSummary | null>(null)
  const isLoading = ref(true)
  const hasError = ref(false)

  async function load() {
    isLoading.value = true
    hasError.value = false

    try {
      summary.value = await getArchiveSummaryService()
    } catch (error) {
      hasError.value = true
      notify(
        'error',
        'No se pudo cargar el resumen de archivados',
        firstProblemMessage(error as ApiProblemDetails),
      )
    } finally {
      isLoading.value = false
    }
  }

  onMounted(load)

  return { summary, isLoading, hasError, load }
}
