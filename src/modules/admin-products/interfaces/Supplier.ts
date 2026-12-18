export interface Supplier {
  id: number
  name: string
  /** Products of the category that use this supplier; sent by `GET /categories/{id}/suppliers`. */
  products_count?: number
}
