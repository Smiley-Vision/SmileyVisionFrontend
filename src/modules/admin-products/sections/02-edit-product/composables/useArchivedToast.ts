import { type RouteLocationRaw, useRouter } from 'vue-router'

import { type ApiProblemDetails, firstProblemMessage } from '@/modules/core/api/apiProblem'
import { useAppToast } from '@/modules/core/composables/useAppToast'

/** Longer than usual, to have time to undo. */
const TOAST_LIFE = 8000

interface ArchivedNotice {
  summary: string
  message: string
  /** Where it can be found in Archivados. */
  to: RouteLocationRaw
  /** Recovers what was just archived. */
  undo: () => Promise<unknown>
  onUndone: () => void
}

/** Tells that something was archived, offering to undo it or to see it in Archivados. */
export function useArchivedToast() {
  const notify = useAppToast()
  const router = useRouter()

  return function notifyArchived({ summary, message, to, undo, onUndone }: ArchivedNotice) {
    async function runUndo() {
      try {
        await undo()
        notify('success', 'Archivado deshecho', 'Vuelve a estar disponible en la tienda.')
        onUndone()
      } catch (error) {
        notify('error', 'No se pudo deshacer', firstProblemMessage(error as ApiProblemDetails))
      }
    }

    notify('success', summary, message, TOAST_LIFE, [
      { label: 'Deshacer', run: runUndo },
      { label: 'Ver en Archivados', run: () => router.push(to) },
    ])
  }
}
