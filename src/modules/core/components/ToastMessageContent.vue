<script lang="ts">
import type { ToastMessageOptions } from 'primevue/toast'

export interface ToastAction {
  label: string
  /** The notification closes once it finishes. */
  run: () => void | Promise<unknown>
}

export interface AppToastMessage extends ToastMessageOptions {
  actions?: ToastAction[]
}
</script>

<script setup lang="ts">
import { useToast } from 'primevue'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

/** PrimeVue's own layout of a notification, plus its actions. */
const props = defineProps<{
  message: AppToastMessage
}>()

const ICONS: Partial<Record<string, string>> = {
  success: 'pi-check',
  info: 'pi-info-circle',
  warn: 'pi-exclamation-triangle',
  error: 'pi-times-circle',
}

const toast = useToast()
const route = useRoute()

const icon = computed(() => ICONS[props.message.severity ?? ''])
const isRunning = ref(false)

function dismiss() {
  toast.remove(props.message)
}

async function run(action: ToastAction) {
  isRunning.value = true

  try {
    await action.run()
  } finally {
    dismiss()
  }
}

// The actions belong to the page that offered them: another one wouldn't show their effect.
watch(
  () => route.path,
  () => {
    if (props.message.actions?.length) dismiss()
  },
)
</script>

<template>
  <i v-if="icon" class="p-toast-message-icon pi" :class="icon" aria-hidden="true" />
  <div class="p-toast-message-text">
    <span class="p-toast-summary">{{ message.summary }}</span>
    <div v-if="message.detail" class="p-toast-detail">{{ message.detail }}</div>
    <div v-if="message.actions?.length" class="mt-1 flex flex-wrap gap-x-5 gap-y-1">
      <button
        v-for="action in message.actions"
        :key="action.label"
        type="button"
        class="text-sm font-bold underline underline-offset-2 hover:no-underline disabled:opacity-50"
        :disabled="isRunning"
        @click="run(action)"
      >
        {{ action.label }}
      </button>
    </div>
  </div>
</template>
