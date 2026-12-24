<script setup lang="ts">
import vTooltip from 'primevue/tooltip'
import { computed, ref, useId } from 'vue'

import { useAppToast } from '@/modules/core/composables/useAppToast'

import type { ArchiveReason } from '../interfaces/Archive'
import { type RecoveryBlocker, blockerMessage, canRecoverManually } from '../utils/archive'
import ArchiveReasonTags from './ArchiveReasonTags.vue'

/**
 * Expandable card of an archived entity: name, reasons and "Recuperar"; when expanded, its
 * details (default slot) and what keeps it from being recovered.
 */
const props = defineProps<{
  name: string
  reasons: ArchiveReason[]
  blockers: RecoveryBlocker[]
}>()

const emit = defineEmits<{
  expand: []
}>()

const notify = useAppToast()
const detailsId = useId()
const isExpanded = ref(false)

const isRecoverable = computed(() => canRecoverManually(props.reasons))
const blockedTooltip = computed(() => props.blockers.map(blockerMessage).join('\n'))

function toggle() {
  isExpanded.value = !isExpanded.value
  if (isExpanded.value) emit('expand')
}

// TODO: open the recovery dialog once it exists.
function recover() {
  notify('info', 'Próximamente', 'La recuperación de elementos archivados aún no está disponible.')
}
</script>

<template>
  <article
    class="rounded-2xl border shadow-sm transition-colors"
    :class="
      isExpanded ? 'border-sky-200 bg-sky-50/50' : 'border-sky-100 bg-white hover:border-sky-300'
    "
  >
    <!-- The toggle covers the whole header, under "Recuperar" -->
    <header class="relative flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 sm:px-6">
      <div class="flex min-w-0 flex-1 basis-60 flex-wrap items-center gap-x-4 gap-y-2">
        <h3 class="min-w-0 text-lg font-bold text-sky-800">
          <button
            type="button"
            class="flex items-center gap-x-3 text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-sky-600"
            :aria-expanded="isExpanded"
            :aria-controls="detailsId"
            @click="toggle"
          >
            <i
              class="pi pi-chevron-right text-xs text-slate-500 transition-transform duration-200"
              :class="{ 'rotate-90': isExpanded }"
              aria-hidden="true"
            />
            <span class="min-w-0 break-words">{{ name }}</span>
          </button>
        </h3>
        <ArchiveReasonTags :reasons="reasons" />
      </div>

      <!-- A disabled button fires no mouse events, so the tooltip goes on its wrapper -->
      <span
        v-tooltip.top="{ value: blockedTooltip, disabled: isRecoverable }"
        class="relative z-10 shrink-0"
      >
        <Button
          label="Recuperar"
          :icon="isRecoverable ? 'pi pi-undo' : 'pi pi-lock'"
          :severity="isRecoverable ? undefined : 'secondary'"
          variant="outlined"
          size="small"
          :disabled="!isRecoverable"
          :aria-label="`Recuperar ${name}`"
          @click="recover"
        />
      </span>
    </header>

    <div
      v-if="isExpanded"
      :id="detailsId"
      class="flex flex-col gap-y-4 px-5 pb-5 text-slate-600 sm:px-6 sm:pl-12"
    >
      <slot />

      <p
        v-for="blocker in blockers"
        :key="blocker.key"
        class="flex gap-x-3 rounded-lg bg-sky-100/70 px-4 py-3 text-sm leading-6 text-sky-900"
      >
        <i class="pi pi-info-circle mt-1 shrink-0 text-sky-600" aria-hidden="true" />
        <span>
          No se puede recuperar de forma individual mientras {{ blocker.subject }}
          <strong>{{ blocker.name }}</strong> siga archivado. Recupérelo desde
          <RouterLink v-if="blocker.to" :to="blocker.to" class="font-bold text-sky-700 underline"
            >Archivados → {{ blocker.section }}</RouterLink
          ><strong v-else>Archivados → {{ blocker.section }}</strong
          >.
        </span>
      </p>
    </div>
  </article>
</template>
