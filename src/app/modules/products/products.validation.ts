import { z } from 'zod'
import mongoose from 'mongoose'

// Helper for MongoDB ObjectId validation
const objectId = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid ObjectId format'
  })

// Price Schema
const priceSchema = z.object({
  original: z
    .number({ required_error: 'Original price is required' })
    .positive({ message: 'Original price must be greater than 0' }),
  current: z
    .number({ required_error: 'Current price is required' })
    .positive({ message: 'Current price must be greater than 0' }),
  discountPercent: z
    .number()
    .min(0, { message: 'Discount cannot be negative' })
    .max(100, { message: 'Discount cannot exceed 100%' })
    .default(0)
    .optional()
})

// ✅ CREATE Product Validation
export const createProductValidation = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Product title is required' })
      .min(2, { message: 'Title must be at least 2 characters long' }),
    category: objectId,
    description: z.string().optional(),
    images: z
      .array(z.string().url({ message: 'Each image must be a valid URL' }))
      .optional(),

    cuttingOption: z.enum(['whole', 'cleaned', 'cut pieces']).optional(),

    weightPerUnit: z
      .number()
      .positive({ message: 'Weight per unit must be greater than 0' })
      .optional(),

    isWeightBased: z.boolean().optional(),
    minOrderWeight: z.number().optional(),
    maxOrderWeight: z.number().optional(),

    unit: z.string().default('kg').optional(),
    isFresh: z.boolean().default(true).optional(),

    price: priceSchema,

    totalStock: z
      .number()
      .int()
      .nonnegative({ message: 'Total stock cannot be negative' }),

    status: z.enum(['active', 'inactive', 'draft']).default('active')
  })
})

// ✅ UPDATE Product Validation (all optional)
export const updateProductValidation = z.object({
  body: z.object({
    title: z.string().min(2).optional(),
    category: objectId.optional(),
    description: z.string().optional(),
    images: z
      .array(z.string().url({ message: 'Each image must be a valid URL' }))
      .optional(),
    cuttingOption: z.enum(['whole', 'cleaned', 'cut pieces']).optional(),
    weightPerUnit: z.number().positive().optional(),
    weightVariants: z.array(
      z.object({
        minQty: z.number().optional(),
        maxQty: z.number().optional(),
        weightPerUnit: z.number().optional()
      })
    ),

    isWeightBased: z.boolean().optional(),
    minOrderWeight: z.number().optional(),
    maxOrderWeight: z.number().optional(),

    unit: z.string().optional(),
    isFresh: z.boolean().optional(),
    price: priceSchema.partial(),
    totalStock: z.number().int().nonnegative().optional(),

    status: z.enum(['active', 'inactive', 'draft']).optional()
  })
})

// ✅ GET Products Query Validation
export const getProductsQueryValidation = z.object({
  query: z.object({
    searchTerm: z.string().optional(),
    page: z
      .string()
      .transform((val) => parseInt(val, 10))
      .refine((val) => !isNaN(val) && val > 0, {
        message: 'Page must be a positive number'
      })
      .optional()
      .default('1'),
    limit: z
      .string()
      .transform((val) => parseInt(val, 10))
      .refine((val) => !isNaN(val) && val > 0 && val <= 100, {
        message: 'Limit must be between 1 and 100'
      })
      .optional()
      .default('10'),
    category: z.string().optional(),
    status: z.enum(['active', 'inactive', 'draft', 'all']).optional(),
    isFeatured: z
      .string()
      .transform((val) => val === 'true')
      .optional(),
    isFresh: z
      .string()
      .transform((val) => val === 'true')
      .optional(),
    cuttingOption: z.enum(['whole', 'cleaned', 'cut pieces', 'all']).optional(),
    minPrice: z
      .string()
      .transform((val) => parseFloat(val))
      .refine((val) => !isNaN(val) && val >= 0, {
        message: 'Min price must be a non-negative number'
      })
      .optional(),
    maxPrice: z
      .string()
      .transform((val) => parseFloat(val))
      .refine((val) => !isNaN(val) && val >= 0, {
        message: 'Max price must be a non-negative number'
      })
      .optional(),
    sortBy: z
      .enum(['createdAt', 'updatedAt', 'title', 'price', 'totalStock'])
      .optional()
      .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc')
  })
})
