<script setup lang="ts">
import { ref, useId } from 'vue'

import type { ArchiveReason } from '../interfaces/Archive'
import type { RecoveryBlocker } from '../utils/archive'
import ArchiveReasonTags from './ArchiveReasonTags.vue'
import RecoverButton from './RecoverButton.vue'

/**
 * Expandable card of an archived entity: name, reasons (or its category, for the entities that
 * can only be archived individually) and "Recuperar"; when expanded, its details (default slot)
 * and what keeps it from being recovered.
 */
defineProps<{
  name: string
  reasons: ArchiveReason[]
  blockers: RecoveryBlocker[]
  category?: string
}>()

const emit = defineEmits<{
  expand: []
  recover: []
}>()

const detailsId = useId()
const isExpanded = ref(false)
/** The details stay in the page once shown, so what they load isn't requested again. */
const hasBeenExpanded = ref(false)

function toggle() {
  isExpanded.value = !isExpanded.value
  if (!isExpanded.value) return

  hasBeenExpanded.value = true
  emit('expand')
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
        <span
          v-if="category"
          class="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600"
        >
          {{ category }}
        </span>
        <ArchiveReasonTags v-else :reasons="reasons" />
      </div>

      <RecoverButton
        :name="name"
        :reasons="reasons"
        :blockers="blockers"
        class="relative z-10"
        @recover="emit('recover')"
      />
    </header>

    <div
      v-if="hasBeenExpanded"
      v-show="isExpanded"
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
          <RouterLink :to="blocker.to" class="font-bold text-sky-700 underline"
            >Archivados → {{ blocker.section }}</RouterLink
          >.
        </span>
      </p>
    </div>
  </article>
</template>
