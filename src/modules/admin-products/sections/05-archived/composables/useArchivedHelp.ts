import { ref } from 'vue'

const SEEN_STORAGE_KEY = 'archived-help-seen'

/** Visibility of "Sobre Archivados": it opens by itself only on the first visit. */
export function useArchivedHelp() {
  const isHelpVisible = ref(localStorage.getItem(SEEN_STORAGE_KEY) === null)
  localStorage.setItem(SEEN_STORAGE_KEY, 'true')

  return { isHelpVisible }
}
