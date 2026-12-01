import { z } from 'zod'
import mongoose from 'mongoose'

// Helper for MongoDB ObjectId validation
const objectId = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid ObjectId format'
  })

// Area enum
const areaEnum = z.enum(['insideDhaka', 'outsideDhaka'])

// Payment method enum
const paymentMethodEnum = z.enum(['cod', 'online'])

// Payment status enum
const paymentStatusEnum = z.enum(['pending', 'paid'])

// Order status enum
const orderStatusEnum = z.enum([
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
  'cancelled'
])

// Enhanced checkout form validation
export const createOrderValidation = z.object({
  body: z
    .object({
      // Customer Information
      userId: objectId.optional(),
      name: z
        .string({ required_error: 'Customer name is required' })
        .min(2, { message: 'Name must be at least 2 characters long' })
        .max(50, { message: 'Name cannot exceed 50 characters' })
        .regex(/^[a-zA-Z\s]+$/, {
          message: 'Name can only contain letters and spaces'
        }),

      email: z.string().optional(),

      phone: z
        .string({ required_error: 'Phone number is required' })
        .min(10, { message: 'Phone number must be at least 10 digits' })
        .max(15, { message: 'Phone number cannot exceed 15 digits' })
        .regex(/^[0-9+\-\s()]+$/, { message: 'Invalid phone number format' }),

      address: z
        .string({ required_error: 'Address is required' })
        .min(10, { message: 'Address must be at least 10 characters long' })
        .max(200, { message: 'Address cannot exceed 200 characters' }),

      area: areaEnum,

      // Payment Information
      paymentMethod: paymentMethodEnum,
      paymentStatus: paymentStatusEnum.optional().default('pending'),

      // Pricing Information
      discount: z
        .number()
        .min(0, { message: 'Discount cannot be negative' })
        .max(999999, { message: 'Discount amount too large' })
        .optional(),

      couponCode: z
        .string()
        .min(3, { message: 'Coupon code must be at least 3 characters' })
        .max(20, { message: 'Coupon code cannot exceed 20 characters' })
        .regex(/^[A-Z0-9_-]+$/, {
          message:
            'Coupon code can only contain uppercase letters, numbers, hyphens, and underscores'
        })
        .optional(),

      couponDiscount: z
        .number()
        .min(0, { message: 'Coupon discount cannot be negative' })
        .max(999999, { message: 'Coupon discount amount too large' })
        .optional(),

      shippingCost: z
        .number({ required_error: 'Shipping cost is required' })
        .min(0, { message: 'Shipping cost cannot be negative' })
        .max(999999, { message: 'Shipping cost too large' }),

      subTotal: z
        .number()
        .min(0, { message: 'Subtotal cannot be negative' })
        .max(999999, { message: 'Subtotal too large' })
        .optional(),

      total: z
        .number()
        .min(0, { message: 'Total amount cannot be negative' })
        .max(999999, { message: 'Total amount too large' })
        .optional(),

      // Products Validation
      products: z
        .array(
          z.object({
            productId: objectId,
            quantity: z
              .number({ required_error: 'Product quantity is required' })
              .min(1, { message: 'Quantity must be at least 1' })
              .max(100, { message: 'Quantity cannot exceed 100' })
              .int({ message: 'Quantity must be a whole number' }),
            cuttingOption: z
              .enum(['whole', 'cleaned', 'cut pieces'], {
                message: 'Cutting option must be whole, cleaned, or cut pieces'
              })
              .optional(),
            selectedWeight: z.number().optional(),
            variant: z.string().optional()
          })
        )
        .min(1, { message: 'At least one product is required' })
        .max(20, { message: 'Cannot order more than 20 different products' }),

      // Order Status and Dates
      status: orderStatusEnum.optional().default('pending'),
      isDeleted: z.boolean().optional().default(false),

      // Optional Fields
      confirmedAt: z
        .string()
        .datetime({ message: 'Invalid date format' })
        .optional()
        .transform((val) => (val ? new Date(val) : undefined)),

      shippedAt: z
        .string()
        .datetime({ message: 'Invalid date format' })
        .optional()
        .transform((val) => (val ? new Date(val) : undefined)),

      deliveredAt: z
        .string()
        .datetime({ message: 'Invalid date format' })
        .optional()
        .transform((val) => (val ? new Date(val) : undefined)),

      cancelledAt: z
        .string()
        .datetime({ message: 'Invalid date format' })
        .optional()
        .transform((val) => (val ? new Date(val) : undefined)),

      notes: z
        .string()
        .max(500, { message: 'Notes cannot exceed 500 characters' })
        .optional(),

      assignedDelivery: z
        .string()
        .max(50, {
          message: 'Delivery person name cannot exceed 50 characters'
        })
        .optional()
    })
    // Custom validation for order totals
    // .refine(
    //   (data) => {
    //     if (data.subTotal && data.shippingCost && data.total) {
    //       const calculatedTotal =
    //         data.subTotal +
    //         data.shippingCost -
    //         (data.discount || 0) -
    //         (data.couponDiscount || 0)
    //       return Math.abs(calculatedTotal - data.total) < 0.01 // Allow small floating point differences
    //     }
    //     return true
    //   },
    //   {
    //     message:
    //       'Total amount does not match calculated total (subtotal + shipping - discount - coupon discount)',
    //     path: ['total']
    //   }
    // )
    // Validate coupon code format if provided
    .refine(
      (data) => {
        if (data.couponCode && data.couponDiscount === undefined) {
          return false // If coupon code is provided, coupon discount should be calculated
        }
        return true
      },
      {
        message:
          'Coupon discount must be calculated when coupon code is provided',
        path: ['couponDiscount']
      }
    )
})

// Coupon validation for checkout
export const validateCouponValidation = z.object({
  body: z.object({
    code: z
      .string({ required_error: 'Coupon code is required' })
      .min(3, { message: 'Coupon code must be at least 3 characters' })
      .max(20, { message: 'Coupon code cannot exceed 20 characters' })
      .regex(/^[A-Z0-9_-]+$/, {
        message:
          'Coupon code can only contain uppercase letters, numbers, hyphens, and underscores'
      }),

    orderAmount: z
      .number({ required_error: 'Order amount is required' })
      .min(0, { message: 'Order amount cannot be negative' })
      .max(999999, { message: 'Order amount too large' }),

    productIds: z.array(objectId).optional(),

    categoryIds: z.array(objectId).optional()
  })
})

// Update order validation
export const updateOrderValidation = z.object({
  body: z.object({
    status: orderStatusEnum.optional(),
    paymentStatus: paymentStatusEnum.optional(),
    notes: z
      .string()
      .max(500, { message: 'Notes cannot exceed 500 characters' })
      .optional(),
    assignedDelivery: z
      .string()
      .max(50, { message: 'Delivery person name cannot exceed 50 characters' })
      .optional()
  })
})
