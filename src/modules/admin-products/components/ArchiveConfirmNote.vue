<script setup lang="ts">
/** Note of `ArchiveConfirmDialog`: something to know (info) or to be careful with (warning). */
defineProps<{
  tone: 'info' | 'warning'
}>()
</script>

<template>
  <div
    class="flex gap-x-3 rounded-lg px-4 py-3 text-sm leading-6"
    :class="tone === 'info' ? 'bg-sky-50 text-sky-900' : 'bg-amber-50 text-amber-900'"
  >
    <i
      class="pi mt-1 shrink-0"
      :class="
        tone === 'info' ? 'pi-info-circle text-sky-600' : 'pi-exclamation-triangle text-amber-600'
      "
      aria-hidden="true"
    />
    <div class="min-w-0 break-words"><slot /></div>
  </div>
</template>
