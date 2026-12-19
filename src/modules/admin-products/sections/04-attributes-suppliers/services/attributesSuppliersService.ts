import type { Supplier } from '@/modules/admin-products/interfaces/Supplier'
import type { Variation, VariationValueType } from '@/modules/admin-products/interfaces/Variation'
import smileyApi from '@/modules/core/api/smileyApi'

interface ApiItemResponse<T> {
  data: T
}

export interface NewAttributePayload {
  category_id: number
  name: string
  value_type: VariationValueType
  values: string[]
}

/** Every supplier of the system, whatever its categories. */
export async function getAllSuppliersService() {
  return (await smileyApi.get<ApiItemResponse<Supplier[]>>('/suppliers')).data.data
}

/** Creates an attribute (variation) with its initial values; answers it with its options. */
export async function createAttributeService(payload: NewAttributePayload) {
  return (await smileyApi.post<ApiItemResponse<Variation>>('/variations', payload)).data.data
}

/** Adds values to an attribute; answers the attribute with all its options. */
export async function addAttributeValuesService(attributeId: number, values: string[]) {
  return (
    await smileyApi.post<ApiItemResponse<Variation>>(`/variations/${attributeId}/options`, {
      values,
    })
  ).data.data
}

/** Registers a brand-new supplier and adds it to the category. */
export async function createSupplierService(name: string, categoryId: number) {
  return (
    await smileyApi.post<ApiItemResponse<Supplier>>('/suppliers', {
      name,
      category_id: categoryId,
    })
  ).data.data
}

/** Adds a supplier that already exists (in another category) to the category. */
export async function attachSupplierService(categoryId: number, supplierId: number) {
  return (
    await smileyApi.post<ApiItemResponse<Supplier>>(`/categories/${categoryId}/suppliers`, {
      supplier_id: supplierId,
    })
  ).data.data
}
