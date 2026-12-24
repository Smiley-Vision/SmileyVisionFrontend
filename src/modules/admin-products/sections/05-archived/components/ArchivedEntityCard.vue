<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/** One of the four boxes of Archivados: an entity and how many archived elements it has. */
defineProps<{
  label: string
  description: string
  /** PrimeIcons class, e.g. "pi-tag". */
  icon: string
  /** Null while unknown. */
  count: number | null
  /** What `count` counts, e.g. "entidades" or "2 base · 4 ítems". */
  countDetail: string
  loading: boolean
  /** The entity's view. Without one the card can't be opened yet. */
  to?: RouteLocationRaw
}>()
</script>

<template>
  <component
    :is="to ? 'RouterLink' : 'div'"
    :to="to"
    class="group flex h-full items-center gap-x-5 rounded-2xl border border-sky-100 bg-white p-6 shadow-sm transition duration-200"
    :class="{
      'hover:-translate-y-1 hover:border-sky-300 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600':
        to,
    }"
  >
    <span
      class="flex size-14 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-colors duration-200"
      :class="{ 'group-hover:bg-sky-100': to }"
      aria-hidden="true"
    >
      <i class="pi text-2xl" :class="icon" />
    </span>

    <div class="flex min-w-0 flex-1 flex-col gap-y-1">
      <h2 class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl font-bold text-sky-800">
        {{ label }}
        <span
          v-if="!to"
          class="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-500"
        >
          Próximamente
        </span>
      </h2>
      <p class="text-sm leading-6 text-slate-600 md:text-base">{{ description }}</p>
    </div>

    <Skeleton v-if="loading" width="4rem" height="3rem" class="shrink-0" />
    <p v-else-if="count === 0" class="max-w-28 shrink-0 text-right text-sm text-slate-500">
      No hay elementos archivados
    </p>
    <p v-else-if="count !== null" class="flex shrink-0 flex-col text-right">
      <span class="text-3xl font-bold text-sky-800">{{ count }}</span>
      <span class="text-sm text-slate-500">{{ countDetail }}</span>
    </p>
    <span v-else class="shrink-0 text-2xl text-slate-400" aria-label="Conteo no disponible">—</span>
  </component>
</template>
