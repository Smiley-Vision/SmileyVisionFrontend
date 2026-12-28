import { useToast } from 'primevue'

import type {
  AppToastMessage,
  ToastAction,
} from '@/modules/core/components/ToastMessageContent.vue'

type ToastSeverity = 'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast'

const DEFAULT_TOAST_LIFE = 4000

export function useAppToast() {
  const toast = useToast()

  return function notify(
    severity: ToastSeverity,
    summary: string,
    message: string,
    life: number = DEFAULT_TOAST_LIFE,
    actions?: ToastAction[],
  ) {
    const options: AppToastMessage = { severity, summary, detail: message, life, actions }
    toast.add(options)
  }
}
