import type { FormSubmitEvent } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { type Ref, computed, ref } from 'vue'
import type { z } from 'zod'

import {
  type ProductCategorySlug,
  useProductCatalog,
} from '@/modules/admin-products/composables/useProductCatalog'
import { useAppToast } from '@/modules/core/composables/useAppToast'

import { equipmentItemSchema } from '../schemas/equipmentItemSchema'
import { frameItemSchema } from '../schemas/frameItemSchema'
import { productBaseSchema } from '../schemas/productBaseSchema'
import { useCreateProductSubmit } from './useCreateProductSubmit'
import type { FrameFieldsHandle } from './useFrameVariants'
import { useLensSeries } from './useLensSeries'

export interface ProductTypeCard {
  id: number
  slug: ProductCategorySlug
  label: string
}

/** Product types offered by the form, in display order. */
const PRODUCT_TYPES: { slug: ProductCategorySlug; label: string }[] = [
  { slug: 'equipos', label: 'Equipo' },
  { slug: 'armazones', label: 'Armazón' },
  { slug: 'micas', label: 'Mica' },
]

/**
 * State and behaviour of the create-product form: which product type is selected, the schema
 * and initial values for that type, and the submit that validates the type-specific parts.
 *
 * `frameFields` is the template ref to `CreateFrameItemFields`, whose variant rows live outside
 * the PrimeVue form and are validated by hand on submit.
 */
export function useCreateProductForm(frameFields: Ref<FrameFieldsHandle | null>) {
  const notify = useAppToast()
  const catalog = useProductCatalog()
  const lensSeries = useLensSeries()
  const { isSubmitting, submit } = useCreateProductSubmit()

  const selectedTypeSlug = ref<ProductCategorySlug | ''>('')

  const typeCards = computed<ProductTypeCard[]>(() =>
    PRODUCT_TYPES.flatMap(({ slug, label }) => {
      const category = catalog.findCategoryBySlug(slug)

      return category ? [{ id: category.id, slug, label }] : []
    }),
  )

  const schema = computed(() => {
    if (selectedTypeSlug.value === 'equipos') {
      return productBaseSchema.extend(equipmentItemSchema.shape)
    }

    if (selectedTypeSlug.value === 'armazones') {
      return productBaseSchema.extend(frameItemSchema.shape)
    }

    return productBaseSchema
  })

  const resolver = computed(() => zodResolver(schema.value as z.ZodType))

  const initialValues = computed(() => {
    const base = {
      category_id: catalog.findCategoryBySlug(selectedTypeSlug.value || 'equipos')?.id ?? null,
      supplier_id: null,
      image: null,
      name: '',
      description: '',
    }

    if (selectedTypeSlug.value === 'equipos') {
      return { ...base, sku: '', price: 0 }
    }

    if (selectedTypeSlug.value === 'armazones') {
      return { ...base, sku_prefix: '', color_option_ids: [], material_option_ids: [] }
    }

    return base
  })

  function selectProductType(slug: ProductCategorySlug) {
    selectedTypeSlug.value = slug
    lensSeries.reset()

    const category = catalog.findCategoryBySlug(slug)

    if (!category) return

    catalog.loadSuppliersForCategory(category.id)

    if (slug === 'armazones') {
      catalog.loadFrameVariations(category.id)
    }
  }

  /** Validates the parts the PrimeVue form doesn't track; returns false (and warns) on error. */
  function validateTypeSpecificFields(): boolean {
    if (selectedTypeSlug.value === 'armazones') {
      const frameErrors = frameFields.value?.validateRows() ?? []

      if (frameErrors.length > 0) {
        notify('warn', 'Revisa las variantes', frameErrors[0])
        return false
      }
    }

    if (selectedTypeSlug.value === 'micas' && !lensSeries.isValid.value) {
      notify('warn', 'Revisa las series', 'Corrige los errores en las series de mica.')
      return false
    }

    return true
  }

  async function handleSubmit(event: FormSubmitEvent) {
    if (!event.valid || !selectedTypeSlug.value) return
    if (!validateTypeSpecificFields()) return

    const type = selectedTypeSlug.value
    const values = event.values as Record<string, unknown>

    const success = await submit({
      category: type,
      base: {
        category_id: values.category_id as number,
        supplier_id: values.supplier_id as number,
        image: values.image as File,
        name: values.name as string,
        description: values.description as string,
      },
      equipment:
        type === 'equipos'
          ? { sku: values.sku as string, price: values.price as number }
          : undefined,
      frame:
        type === 'armazones' && frameFields.value
          ? { combinations: frameFields.value.combinations, rows: frameFields.value.rows }
          : undefined,
      lens: type === 'micas' ? { series: lensSeries.series } : undefined,
    })

    if (success) {
      selectedTypeSlug.value = ''
      lensSeries.reset()
    }
  }

  return {
    catalog,
    lensSeries,
    isSubmitting,
    selectedTypeSlug,
    typeCards,
    resolver,
    initialValues,
    selectProductType,
    handleSubmit,
  }
}
