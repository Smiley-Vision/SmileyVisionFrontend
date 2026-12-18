<script lang="ts">
import type { RouteLocationRaw } from 'vue-router'

export interface AdminBreadcrumb {
  label: string
  /** Omit on the last crumb: it is the current page. */
  to?: RouteLocationRaw
}
</script>

<script setup lang="ts">
/**
 * Shared shell of every admin panel: page width and padding, plus the header (title and
 * description). Above the title goes either a breadcrumb trail (sections inside a panel, e.g.
 * "Administración de productos > Editar producto") or, for a top-level panel, the
 * "Panel de administración" eyebrow.
 */
defineProps<{
  title: string
  description?: string
  breadcrumbs?: AdminBreadcrumb[]
}>()

defineSlots<{
  /** Buttons aligned to the right of the title (e.g. report downloads). */
  actions?(): unknown
  /** Inline next to the title itself (e.g. a help icon). */
  'title-append'?(): unknown
  default(): unknown
}>()
</script>

<template>
  <div
    class="mx-auto flex w-full max-w-7xl flex-col gap-y-8 px-6 py-8 lg:gap-y-10 lg:px-12 lg:py-12"
  >
    <header
      class="flex flex-col gap-6 border-b border-sky-100 pb-8 md:flex-row md:items-end md:justify-between"
    >
      <div class="flex flex-col gap-y-3">
        <nav v-if="breadcrumbs?.length" aria-label="Ruta de navegación">
          <ol
            class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold uppercase tracking-wider sm:text-sm"
          >
            <li
              v-for="(crumb, index) in breadcrumbs"
              :key="index"
              class="flex items-center gap-x-2"
            >
              <i
                v-if="index > 0"
                class="pi pi-chevron-right text-[0.6rem] text-slate-400"
                aria-hidden="true"
              />
              <RouterLink
                v-if="crumb.to && index < breadcrumbs.length - 1"
                :to="crumb.to"
                class="text-sky-600 transition-colors hover:text-sky-800 hover:underline"
              >
                {{ crumb.label }}
              </RouterLink>
              <span v-else aria-current="page" class="text-slate-500">{{ crumb.label }}</span>
            </li>
          </ol>
        </nav>
        <p
          v-else
          class="flex items-center gap-x-3 text-sm font-bold uppercase tracking-wider text-sky-600"
        >
          <span class="h-0.5 w-8 rounded-full bg-sky-500" aria-hidden="true" />
          Panel de administración
        </p>
        <div class="flex items-center gap-x-4">
          <h1 class="text-4xl font-bold tracking-tight text-sky-800 md:text-5xl">{{ title }}</h1>
          <slot name="title-append" />
        </div>
        <p v-if="description" class="max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
          {{ description }}
        </p>
      </div>

      <div v-if="$slots.actions" class="flex shrink-0 flex-wrap gap-2">
        <slot name="actions" />
      </div>
    </header>

    <slot />
  </div>
</template>
