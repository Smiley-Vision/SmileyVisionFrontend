import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * Which product the edit dialog shows. Supports deep links: `?edit=<id>` (used by the catalog's
 * "edit" shortcut) opens the dialog on load, and the param is removed when the dialog closes.
 */
export function useEditProductModal() {
  const route = useRoute()
  const router = useRouter()

  const selectedProductId = ref<number | null>(null)
  const isOpen = ref(false)

  function open(productId: number) {
    selectedProductId.value = productId
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
  }

  watch(isOpen, (visible) => {
    if (visible) return

    selectedProductId.value = null

    if (route.query.edit) {
      const { edit: _edit, ...rest } = route.query
      void router.replace({ query: rest })
    }
  })

  onMounted(() => {
    if (typeof route.query.edit !== 'string') return

    const productId = Number(route.query.edit)
    if (Number.isInteger(productId) && productId > 0) open(productId)
  })

  return { selectedProductId, isOpen, open, close }
}
