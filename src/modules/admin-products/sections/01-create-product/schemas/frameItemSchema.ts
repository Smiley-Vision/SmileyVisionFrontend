import { z } from 'zod'

export const frameItemSchema = z.object({
  sku_prefix: z
    .string()
    .trim()
    .min(1, { error: 'Captura el prefijo SKU del armazón.' })
    .max(20, { error: 'El prefijo SKU no puede superar los 20 caracteres.' }),
})

export type FrameItemFormValues = z.infer<typeof frameItemSchema>
