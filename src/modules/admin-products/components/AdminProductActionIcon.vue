<script lang="ts">
/**
 * `archived` and `branches` are drawn ahead of their sections (Archivados, Sucursales) so the
 * whole set shares one style; they are not used by the hub yet.
 */
export type AdminProductActionVariant =
  'create' | 'modify' | 'availability' | 'attributes' | 'archived' | 'branches'
</script>

<script setup lang="ts">
import { useId } from 'vue'

/*
 * One icon set, one palette (Tailwind sky): a sky-400 → sky-800 gradient for the main shape,
 * sky-900 for accents, sky-200 for highlights and white for cut-outs. Gradient ids go through
 * `useId()` so several icons can share a page without their <defs> colliding.
 */
const props = defineProps<{
  variant: AdminProductActionVariant
}>()

const uid = useId()
const main = `${uid}-main`
const soft = `${uid}-soft`
</script>

<template>
  <svg
    viewBox="0 0 96 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="h-full w-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="main" x1="12" y1="10" x2="84" y2="88" gradientUnits="userSpaceOnUse">
        <stop stop-color="#38BDF8" />
        <stop offset="1" stop-color="#075985" />
      </linearGradient>
      <linearGradient :id="soft" x1="12" y1="10" x2="84" y2="88" gradientUnits="userSpaceOnUse">
        <stop stop-color="#E0F2FE" />
        <stop offset="1" stop-color="#BAE6FD" />
      </linearGradient>
    </defs>

    <!-- Crear producto: product sheet with a plus badge -->
    <g v-if="props.variant === 'create'">
      <rect x="14" y="10" width="52" height="66" rx="10" :fill="`url(#${soft})`" />
      <rect x="24" y="24" width="26" height="6" rx="3" fill="#7DD3FC" />
      <rect x="24" y="36" width="32" height="6" rx="3" fill="#7DD3FC" />
      <rect x="24" y="48" width="18" height="6" rx="3" fill="#7DD3FC" />
      <circle cx="64" cy="64" r="22" :fill="`url(#${main})`" />
      <rect x="61" y="52" width="6" height="24" rx="3" fill="#fff" />
      <rect x="52" y="61" width="24" height="6" rx="3" fill="#fff" />
    </g>

    <!-- Editar producto: pencil over a sheet -->
    <g v-else-if="props.variant === 'modify'">
      <rect x="10" y="14" width="52" height="66" rx="10" :fill="`url(#${soft})`" />
      <rect x="20" y="28" width="26" height="6" rx="3" fill="#7DD3FC" />
      <rect x="20" y="40" width="18" height="6" rx="3" fill="#7DD3FC" />
      <g transform="rotate(45 60 48)">
        <rect x="51" y="14" width="18" height="54" rx="5" :fill="`url(#${main})`" />
        <rect x="51" y="14" width="18" height="11" rx="5" fill="#0C4A6E" />
        <path d="M51 68H69L60 84Z" fill="#BAE6FD" />
        <path d="M56.5 77.5H63.5L60 84Z" fill="#0C4A6E" />
      </g>
    </g>

    <!-- Inventario: stacked boxes -->
    <g v-else-if="props.variant === 'availability'">
      <rect x="10" y="44" width="36" height="36" rx="7" :fill="`url(#${main})`" />
      <rect x="50" y="44" width="36" height="36" rx="7" :fill="`url(#${main})`" />
      <rect x="30" y="10" width="36" height="32" rx="7" :fill="`url(#${soft})`" />
      <rect x="23" y="44" width="10" height="12" rx="2" fill="#0C4A6E" />
      <rect x="63" y="44" width="10" height="12" rx="2" fill="#0C4A6E" />
      <rect x="43" y="10" width="10" height="11" rx="2" fill="#7DD3FC" />
    </g>

    <!-- Atributos y proveedores: label tag plus a delivery truck badge -->
    <g v-else-if="props.variant === 'attributes'">
      <path
        d="M10 18C10 13.6 13.6 10 18 10H42.7C44.8 10 46.9 10.8 48.4 12.3L78 41.9C81.1 45 81.1 50.1 78 53.2L53.2 78C50.1 81.1 45 81.1 41.9 78L12.3 48.4C10.8 46.9 10 44.8 10 42.7V18Z"
        :fill="`url(#${main})`"
      />
      <circle cx="27" cy="27" r="7" fill="#fff" />
      <rect
        x="34"
        y="44"
        width="22"
        height="6"
        rx="3"
        fill="#BAE6FD"
        transform="rotate(45 45 47)"
      />
      <circle cx="68" cy="70" r="20" fill="#fff" />
      <circle cx="68" cy="70" r="17" fill="#0C4A6E" />
      <rect x="56" y="62" width="15" height="11" rx="2" fill="#E0F2FE" />
      <path d="M72 65H76.5L80 69V73H72V65Z" fill="#7DD3FC" />
      <circle cx="61" cy="75.5" r="3" fill="#E0F2FE" />
      <circle cx="75.5" cy="75.5" r="3" fill="#E0F2FE" />
    </g>

    <!-- Archivados: archive box -->
    <g v-else-if="props.variant === 'archived'">
      <rect x="16" y="34" width="64" height="48" rx="8" :fill="`url(#${main})`" />
      <rect x="10" y="16" width="76" height="22" rx="7" fill="#0C4A6E" />
      <rect x="36" y="48" width="24" height="8" rx="4" fill="#E0F2FE" />
    </g>

    <!-- Sucursales: storefront with a striped awning -->
    <g v-else>
      <rect x="16" y="40" width="64" height="44" rx="6" :fill="`url(#${soft})`" />
      <path
        d="M12 20C12 15.6 15.6 12 20 12H76C80.4 12 84 15.6 84 20V34C84 38.4 80.4 42 76 42H20C15.6 42 12 38.4 12 34V20Z"
        :fill="`url(#${main})`"
      />
      <rect x="30" y="12" width="12" height="30" fill="#BAE6FD" />
      <rect x="54" y="12" width="12" height="30" fill="#BAE6FD" />
      <rect x="24" y="52" width="20" height="16" rx="3" fill="#7DD3FC" />
      <rect x="54" y="56" width="18" height="28" rx="3" fill="#0C4A6E" />
      <rect x="12" y="80" width="72" height="6" rx="3" fill="#075985" />
    </g>
  </svg>
</template>
