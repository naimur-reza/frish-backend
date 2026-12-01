import { z } from 'zod'

const createCouponValidation = z.object({
  body: z
    .object({
      code: z
        .string()
        .min(3, 'Coupon code must be at least 3 characters')
        .max(20, 'Coupon code cannot exceed 20 characters')
        .regex(
          /^[A-Z0-9_-]+$/,
          'Coupon code can only contain uppercase letters, numbers, hyphens, and underscores'
        ),
      description: z.string().optional(),
      discountType: z.enum(['percentage', 'fixed'], {
        required_error: 'Discount type is required',
        invalid_type_error: 'Discount type must be either percentage or fixed'
      }),
      discountValue: z.number().min(0, 'Discount value must be positive'),
      minimumAmount: z
        .number()
        .min(0, 'Minimum amount must be positive')
        .optional(),
      maximumDiscount: z
        .number()
        .min(0, 'Maximum discount must be positive')
        .optional(),
      usageLimit: z
        .number()
        .min(1, 'Usage limit must be at least 1')
        .optional(),
      isActive: z.boolean().default(true),
      validFrom: z.string(),
      validUntil: z.string(),
      applicableProducts: z
        .array(
          z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID format')
        )
        .optional(),
      applicableCategories: z
        .array(
          z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID format')
        )
        .optional()
    })
    .refine(
      (data) => {
        const validFrom = new Date(data.validFrom)
        const validUntil = new Date(data.validUntil)
        return validFrom < validUntil
      },
      {
        message: 'Valid from date must be before valid until date',
        path: ['validUntil']
      }
    )
})

const updateCouponValidation = z.object({
  body: z
    .object({
      code: z
        .string()
        .min(3, 'Coupon code must be at least 3 characters')
        .max(20, 'Coupon code cannot exceed 20 characters')
        .regex(
          /^[A-Z0-9_-]+$/,
          'Coupon code can only contain uppercase letters, numbers, hyphens, and underscores'
        )
        .optional(),
      description: z.string().optional(),
      discountType: z.enum(['percentage', 'fixed']).optional(),
      discountValue: z
        .number()
        .min(0, 'Discount value must be positive')
        .optional(),
      minimumAmount: z
        .number()
        .min(0, 'Minimum amount must be positive')
        .optional(),
      maximumDiscount: z
        .number()
        .min(0, 'Maximum discount must be positive')
        .optional(),
      usageLimit: z
        .number()
        .min(1, 'Usage limit must be at least 1')
        .optional(),
      isActive: z.boolean().optional(),
      validFrom: z.string().optional(),
      validUntil: z.string().optional(),
      applicableProducts: z
        .array(
          z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID format')
        )
        .optional(),
      applicableCategories: z
        .array(
          z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID format')
        )
        .optional()
    })
    .refine(
      (data) => {
        if (data.validFrom && data.validUntil) {
          const validFrom = new Date(data.validFrom)
          const validUntil = new Date(data.validUntil)
          return validFrom < validUntil
        }
        return true
      },
      {
        message: 'Valid from date must be before valid until date',
        path: ['validUntil']
      }
    )
})

const toggleCouponStatusValidation = z.object({
  body: z.object({
    isActive: z.boolean({
      required_error: 'isActive status is required'
    })
  })
})

const validateCouponCodeValidation = z.object({
  body: z.object({
    code: z.string().min(1, 'Coupon code is required'),
    orderAmount: z.number().min(0, 'Order amount must be positive'),
    productIds: z
      .array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID format'))
      .optional(),
    categoryIds: z
      .array(
        z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID format')
      )
      .optional()
  })
})

export {
  createCouponValidation,
  updateCouponValidation,
  toggleCouponStatusValidation,
  validateCouponCodeValidation
}
