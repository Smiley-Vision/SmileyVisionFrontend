<script setup lang="ts">
import vTooltip from 'primevue/tooltip'
import { computed } from 'vue'

import type { ArchiveReason } from '../interfaces/Archive'
import { type RecoveryBlocker, blockerMessage, canRecoverManually } from '../utils/archive'

/** "Recuperar" of an archived entity: locked, with the why, when it can't be recovered by hand. */
const props = defineProps<{
  name: string
  reasons: ArchiveReason[]
  blockers: RecoveryBlocker[]
}>()

const emit = defineEmits<{
  recover: []
}>()

const isRecoverable = computed(() => canRecoverManually(props.reasons))
const blockedTooltip = computed(() => props.blockers.map(blockerMessage).join('\n'))
</script>

<template>
  <!-- A disabled button fires no mouse events, so the tooltip goes on its wrapper -->
  <span
    v-tooltip.top="{ value: blockedTooltip, disabled: isRecoverable }"
    class="inline-block shrink-0"
  >
    <Button
      label="Recuperar"
      :icon="isRecoverable ? 'pi pi-undo' : 'pi pi-lock'"
      :severity="isRecoverable ? undefined : 'secondary'"
      variant="outlined"
      size="small"
      :disabled="!isRecoverable"
      :aria-label="`Recuperar ${name}`"
      @click="emit('recover')"
    />
  </span>
</template>
