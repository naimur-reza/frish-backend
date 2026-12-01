import { z } from 'zod'

export const categoryValidation = {
  createCategorySchema: z.object({
    body: z.object({
      name: z.string({ required_error: 'Name is required' }),
      parentId: z.string({ required_error: 'Parent Id Is Required' })
    })
  }),
  updateCategorySchema: z.object({
    body: z.object({
      name: z.string().optional(),
      parentId: z.string().optional()
      // image, meta fields handled by file upload and optional
    })
  })
}
