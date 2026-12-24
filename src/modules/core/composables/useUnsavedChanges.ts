import { type Ref, onMounted, onUnmounted, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

import { useAuthStore } from '@/modules/core/stores/auth'

/**
 * Asks before losing what a view has unsaved: when going to another view, and, through the
 * browser's own dialog, when reloading or closing the tab. The view shows `UnsavedChangesDialog`
 * while `isAsking`. Call it from a route's view.
 */
export function useUnsavedChanges(isDirty: Readonly<Ref<boolean>>) {
  const auth = useAuthStore()

  const isAsking = ref(false)
  let resolveAnswer: ((discard: boolean) => void) | null = null

  function answer(discard: boolean) {
    isAsking.value = false
    resolveAnswer?.(discard)
    resolveAnswer = null
  }

  /** Resolves to whether the changes can be discarded. */
  function askDiscard(): Promise<boolean> {
    // Only the latest question counts, e.g. when going back twice.
    answer(false)
    isAsking.value = true

    return new Promise((resolve) => {
      resolveAnswer = resolve
    })
  }

  // Without a session there is nothing to stay for: the changes can't be saved.
  onBeforeRouteLeave(() => !isDirty.value || !auth.isAuthenticated || askDiscard())

  function onBeforeUnload(event: BeforeUnloadEvent) {
    if (isDirty.value) event.preventDefault()
  }

  onMounted(() => window.addEventListener('beforeunload', onBeforeUnload))
  onUnmounted(() => window.removeEventListener('beforeunload', onBeforeUnload))

  return { isAsking, askDiscard, answer }
}
