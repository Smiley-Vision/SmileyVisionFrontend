<script setup lang="ts">
import { computed } from 'vue'

import { formatDate } from '@/modules/core/utils/formatDate'

import type { ArchivedEntity } from '../interfaces/Archive'
import { toEntityRow } from '../utils/archive'
import ArchiveReasonTags from './ArchiveReasonTags.vue'
import RecoverButton from './RecoverButton.vue'

/** One row per archived entity, whatever its type. */
const props = defineProps<{
  entities: ArchivedEntity[]
}>()

defineEmits<{
  recover: [entity: ArchivedEntity]
}>()

const rows = computed(() => props.entities.map((entity) => ({ ...toEntityRow(entity), entity })))
</script>

<template>
  <!-- On narrow screens the table scrolls: contained, and `relative` for its sr-only header, so that
       neither widens the page -->
  <div
    class="relative overflow-x-auto rounded-2xl border border-sky-100 bg-white shadow-sm [contain:inline-size]"
  >
    <table class="w-full min-w-[56rem] text-left">
      <thead class="bg-sky-50 text-xs font-bold uppercase tracking-wider text-slate-500">
        <tr>
          <th scope="col" class="px-5 py-3">Tipo</th>
          <th scope="col" class="px-5 py-3">Nombre</th>
          <th scope="col" class="px-5 py-3">Motivos de archivado</th>
          <th scope="col" class="px-5 py-3">Archivado</th>
          <th scope="col" class="px-5 py-3"><span class="sr-only">Acciones</span></th>
        </tr>
      </thead>
      <tbody class="divide-y divide-sky-100">
        <tr v-for="row in rows" :key="row.key">
          <td class="px-5 py-3">
            <span
              class="whitespace-nowrap rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-sky-800"
            >
              {{ row.typeLabel }}
            </span>
          </td>
          <td class="px-5 py-3">
            <span class="font-bold text-sky-800">{{ row.name }}</span>
            <span v-if="row.detail" class="ml-2 text-sm text-slate-500">{{ row.detail }}</span>
          </td>
          <td class="px-5 py-3"><ArchiveReasonTags :reasons="row.reasons" /></td>
          <td class="whitespace-nowrap px-5 py-3 text-slate-600">
            {{ formatDate(row.archivedAt) }}
          </td>
          <td class="px-5 py-3 text-right">
            <RecoverButton
              :name="row.name"
              :reasons="row.reasons"
              :blockers="row.blockers"
              @recover="$emit('recover', row.entity)"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
