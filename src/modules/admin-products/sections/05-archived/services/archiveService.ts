import smileyApi from '@/modules/core/api/smileyApi'

import type {
  ArchiveFilterOptions,
  ArchiveSummary,
  ArchivedEntity,
  ArchivedItem,
  ArchivedProduct,
  ArchivedSupplier,
  ArchivedVariationOption,
  ItemsRecoveryPreview,
  SupplierRecoveryPreview,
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

export async function getArchivedVariationOptionsService(params: ArchiveListParams) {
  return (
    await smileyApi.get<PaginatedResponse<ArchivedVariationOption>>('/archive/variation-options', {
      params,
    })
  ).data
}

export async function getArchivedSuppliersService(params: ArchiveListParams) {
  return (
    await smileyApi.get<PaginatedResponse<ArchivedSupplier>>('/archive/suppliers', { params })
  ).data
}

/** Archived entities of every type together. */
export async function getArchivedEntitiesService(params: ArchiveListParams) {
  return (await smileyApi.get<PaginatedResponse<ArchivedEntity>>('/archive/entities', { params }))
    .data
}

export async function getProductRecoveryPreviewService(productId: number) {
  return (
    await smileyApi.get<ApiItemResponse<ItemsRecoveryPreview>>(`/products/${productId}/recover`)
  ).data.data
}

export async function getValueRecoveryPreviewService(optionId: number) {
  return (
    await smileyApi.get<ApiItemResponse<ItemsRecoveryPreview>>(
      `/variations/options/${optionId}/recover`,
    )
  ).data.data
}

export async function getSupplierRecoveryPreviewService(categoryId: number, supplierId: number) {
  return (
    await smileyApi.get<ApiItemResponse<SupplierRecoveryPreview>>(
      `/categories/${categoryId}/suppliers/${supplierId}/recover`,
    )
  ).data.data
}
