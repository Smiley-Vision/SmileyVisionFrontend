<script lang="ts">
export interface ConfirmSummaryRow {
  label: string
  /** Next to the label, e.g. "(otro motivo)". */
  hint?: string
  value: string | number
  /** Shows the value as a green tag, e.g. "Activo". */
  isStatus?: boolean
}
</script>

<script setup lang="ts">
/**
 * Confirmation before archiving or recovering: what it does (default slot), a summary with
 * numbers, and optional notes (`notes` slot). Sections 02 and 05 fill it in.
 */
defineProps<{
  action: 'archive' | 'recover'
  title: string
  summaryTitle: string
  rows: ConfirmSummaryRow[]
  confirmLabel: string
  /** The numbers of the summary are still loading. */
  isLoading?: boolean
  isSubmitting: boolean
}>()

const visible = defineModel<boolean>('visible', { required: true })

const emit = defineEmits<{
  confirm: []
}>()

defineSlots<{
  default(): unknown
  notes?(): unknown
}>()
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    :draggable="false"
    :show-header="false"
    :close-on-escape="!isSubmitting"
    :style="{ width: '34rem' }"
    :breakpoints="{ '640px': '92vw' }"
    :pt="{ root: { 'aria-label': title }, content: { class: '!p-0' } }"
  >
    <div class="flex flex-col gap-y-5 p-6 sm:p-8">
      <div class="flex flex-col items-center gap-y-3 text-center">
        <span
          class="flex size-14 items-center justify-center rounded-full"
          :class="action === 'archive' ? 'bg-red-50 text-red-600' : 'bg-sky-50 text-sky-600'"
          aria-hidden="true"
        >
          <i
            class="pi"
            :class="action === 'archive' ? 'pi-box' : 'pi-undo'"
            style="font-size: 1.5rem"
          />
        </span>
        <h2 class="text-2xl font-bold text-sky-800">{{ title }}</h2>
        <p class="break-words leading-7 text-slate-600"><slot /></p>
      </div>

      <dl class="overflow-hidden rounded-xl border border-slate-200" :aria-busy="isLoading">
        <div class="bg-slate-100 px-4 py-2.5 text-xs font-bold uppercase text-slate-500">
          {{ summaryTitle }}
        </div>
        <div
          v-for="row in rows"
          :key="row.label"
          class="flex items-center justify-between gap-x-4 border-t border-slate-200 px-4 py-3"
        >
          <dt class="text-sky-900">
            {{ row.label }} <span v-if="row.hint" class="text-slate-500">{{ row.hint }}</span>
          </dt>
          <dd class="shrink-0 text-right font-bold text-sky-800">
            <Skeleton v-if="isLoading" width="5rem" height="1.25rem" />
            <span
              v-else-if="row.isStatus"
              class="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-800"
            >
              {{ row.value }}
            </span>
            <template v-else>{{ row.value }}</template>
          </dd>
        </div>
      </dl>

      <slot v-if="!isLoading" name="notes" />

      <div class="flex flex-col-reverse gap-3 sm:flex-row">
        <Button
          label="Cancelar"
          severity="secondary"
          variant="outlined"
          autofocus
          class="sm:flex-1"
          :disabled="isSubmitting"
          @click="visible = false"
        />
        <Button
          :label="confirmLabel"
          :severity="action === 'archive' ? 'danger' : undefined"
          class="sm:flex-[2]"
          :loading="isSubmitting"
          :disabled="isLoading"
          @click="emit('confirm')"
        />
      </div>
    </div>
  </Dialog>
</template>
