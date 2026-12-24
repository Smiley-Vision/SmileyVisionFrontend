import smileyApi from '@/modules/core/api/smileyApi'

import type {
  ArchiveFilterOptions,
  ArchiveSummary,
  ArchivedItem,
  ArchivedProduct,
} from '../interfaces/Archive'

interface ApiItemResponse<T> {
  data: T
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

/** Query params of the archive lists; each endpoint validates the ones it supports. */
export type ArchiveListParams = Record<string, string | number>

export async function getArchiveSummaryService() {
  return (await smileyApi.get<ApiItemResponse<ArchiveSummary>>('/archive/summary')).data.data
}

export async function getArchiveFilterOptionsService() {
  return (await smileyApi.get<ApiItemResponse<ArchiveFilterOptions>>('/archive/filter-options'))
    .data.data
}

export async function getArchivedProductsService(params: ArchiveListParams) {
  return (await smileyApi.get<PaginatedResponse<ArchivedProduct>>('/archive/products', { params }))
    .data
}

export async function getArchivedItemsService(params: ArchiveListParams) {
  return (await smileyApi.get<PaginatedResponse<ArchivedItem>>('/archive/items', { params })).data
}
