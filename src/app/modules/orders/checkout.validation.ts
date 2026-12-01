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

// Cutting option enum
const cuttingOptionEnum = z.enum(['whole', 'cleaned', 'cut pieces'])

// Customer Information Validation
export const customerInfoValidation = z.object({
  name: z
    .string({ required_error: 'Customer name is required' })
    .min(2, { message: 'Name must be at least 2 characters long' })
    .max(50, { message: 'Name cannot exceed 50 characters' })
    .regex(/^[a-zA-Z\s]+$/, {
      message: 'Name can only contain letters and spaces'
    })
    .trim(),

  email: z
    .string({ required_error: 'Email is required' })
    .email({ message: 'Invalid email format' })
    .max(100, { message: 'Email cannot exceed 100 characters' })
    .toLowerCase()
    .trim(),

  phone: z
    .string({ required_error: 'Phone number is required' })
    .min(10, { message: 'Phone number must be at least 10 digits' })
    .max(15, { message: 'Phone number cannot exceed 15 digits' })
    .regex(/^[0-9+\-\s()]+$/, { message: 'Invalid phone number format' })
    .transform((val) => val.replace(/\s/g, '')), // Remove spaces

  address: z
    .string({ required_error: 'Address is required' })
    .min(10, { message: 'Address must be at least 10 characters long' })
    .max(200, { message: 'Address cannot exceed 200 characters' })
    .trim(),

  area: areaEnum
})

// Product Item Validation
export const productItemValidation = z.object({
  productId: objectId,
  quantity: z
    .number({ required_error: 'Product quantity is required' })
    .min(1, { message: 'Quantity must be at least 1' })
    .max(100, { message: 'Quantity cannot exceed 100' })
    .int({ message: 'Quantity must be a whole number' }),
  cuttingOption: cuttingOptionEnum.optional()
})

// Cart Validation
export const cartValidation = z.object({
  products: z
    .array(productItemValidation)
    .min(1, { message: 'At least one product is required' })
    .max(20, { message: 'Cannot order more than 20 different products' })
})

// Payment Information Validation
export const paymentInfoValidation = z.object({
  paymentMethod: paymentMethodEnum,
  couponCode: z
    .string()
    .min(3, { message: 'Coupon code must be at least 3 characters' })
    .max(20, { message: 'Coupon code cannot exceed 20 characters' })
    .regex(/^[A-Z0-9_-]+$/, {
      message:
        'Coupon code can only contain uppercase letters, numbers, hyphens, and underscores'
    })
    .optional()
    .transform((val) => val?.toUpperCase())
})

// Shipping Information Validation
export const shippingInfoValidation = z.object({
  shippingCost: z
    .number({ required_error: 'Shipping cost is required' })
    .min(0, { message: 'Shipping cost cannot be negative' })
    .max(999999, { message: 'Shipping cost too large' }),

  area: areaEnum
})

// Order Summary Validation
export const orderSummaryValidation = z
  .object({
    subTotal: z
      .number()
      .min(0, { message: 'Subtotal cannot be negative' })
      .max(999999, { message: 'Subtotal too large' }),

    discount: z
      .number()
      .min(0, { message: 'Discount cannot be negative' })
      .max(999999, { message: 'Discount amount too large' })
      .optional()
      .default(0),

    couponDiscount: z
      .number()
      .min(0, { message: 'Coupon discount cannot be negative' })
      .max(999999, { message: 'Coupon discount amount too large' })
      .optional()
      .default(0),

    shippingCost: z
      .number()
      .min(0, { message: 'Shipping cost cannot be negative' })
      .max(999999, { message: 'Shipping cost too large' }),

    total: z
      .number()
      .min(0, { message: 'Total amount cannot be negative' })
      .max(999999, { message: 'Total amount too large' })
  })
  .refine(
    (data) => {
      const calculatedTotal =
        data.subTotal + data.shippingCost - data.discount - data.couponDiscount
      return Math.abs(calculatedTotal - data.total) < 0.01 // Allow small floating point differences
    },
    {
      message:
        'Total amount does not match calculated total (subtotal + shipping - discount - coupon discount)',
      path: ['total']
    }
  )

// Complete Checkout Validation
export const checkoutValidation = z.object({
  body: z.object({
    // Customer Information
    customer: customerInfoValidation,

    // Cart Items
    cart: cartValidation,

    // Payment Information
    payment: paymentInfoValidation,

    // Shipping Information
    shipping: shippingInfoValidation,

    // Order Summary
    summary: orderSummaryValidation,

    // Optional Fields
    notes: z
      .string()
      .max(500, { message: 'Notes cannot exceed 500 characters' })
      .optional()
      .transform((val) => val?.trim()),

    userId: objectId.optional()
  })
})

// Quick Checkout Validation (minimal fields)
export const quickCheckoutValidation = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Customer name is required' })
      .min(2, { message: 'Name must be at least 2 characters long' })
      .max(50, { message: 'Name cannot exceed 50 characters' })
      .regex(/^[a-zA-Z\s]+$/, {
        message: 'Name can only contain letters and spaces'
      }),

    email: z
      .string({ required_error: 'Email is required' })
      .email({ message: 'Invalid email format' })
      .max(100, { message: 'Email cannot exceed 100 characters' }),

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
    paymentMethod: paymentMethodEnum,

    products: z
      .array(productItemValidation)
      .min(1, { message: 'At least one product is required' })
      .max(20, { message: 'Cannot order more than 20 different products' }),

    couponCode: z
      .string()
      .min(3, { message: 'Coupon code must be at least 3 characters' })
      .max(20, { message: 'Coupon code cannot exceed 20 characters' })
      .regex(/^[A-Z0-9_-]+$/, {
        message:
          'Coupon code can only contain uppercase letters, numbers, hyphens, and underscores'
      })
      .optional()
  })
})

// Guest Checkout Validation
export const guestCheckoutValidation = z.object({
  body: z.object({
    // Guest Information (no userId)
    name: z
      .string({ required_error: 'Customer name is required' })
      .min(2, { message: 'Name must be at least 2 characters long' })
      .max(50, { message: 'Name cannot exceed 50 characters' })
      .regex(/^[a-zA-Z\s]+$/, {
        message: 'Name can only contain letters and spaces'
      }),

    email: z
      .string({ required_error: 'Email is required' })
      .email({ message: 'Invalid email format' })
      .max(100, { message: 'Email cannot exceed 100 characters' }),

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
    paymentMethod: paymentMethodEnum,

    products: z
      .array(productItemValidation)
      .min(1, { message: 'At least one product is required' })
      .max(20, { message: 'Cannot order more than 20 different products' }),

    couponCode: z
      .string()
      .min(3, { message: 'Coupon code must be at least 3 characters' })
      .max(20, { message: 'Coupon code cannot exceed 20 characters' })
      .regex(/^[A-Z0-9_-]+$/, {
        message:
          'Coupon code can only contain uppercase letters, numbers, hyphens, and underscores'
      })
      .optional(),

    notes: z
      .string()
      .max(500, { message: 'Notes cannot exceed 500 characters' })
      .optional()
  })
})

// Express Checkout Validation (for returning customers)
export const expressCheckoutValidation = z.object({
  body: z.object({
    userId: objectId,
    products: z
      .array(productItemValidation)
      .min(1, { message: 'At least one product is required' })
      .max(20, { message: 'Cannot order more than 20 different products' }),

    paymentMethod: paymentMethodEnum,

    couponCode: z
      .string()
      .min(3, { message: 'Coupon code must be at least 3 characters' })
      .max(20, { message: 'Coupon code cannot exceed 20 characters' })
      .regex(/^[A-Z0-9_-]+$/, {
        message:
          'Coupon code can only contain uppercase letters, numbers, hyphens, and underscores'
      })
      .optional(),

    notes: z
      .string()
      .max(500, { message: 'Notes cannot exceed 500 characters' })
      .optional()
  })
})

// Validation for updating order status
export const updateOrderStatusValidation = z.object({
  body: z.object({
    status: z.enum(
      [
        'pending',
        'confirmed',
        'preparing',
        'shipped',
        'delivered',
        'cancelled'
      ],
      { required_error: 'Order status is required' }
    ),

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

// Validation for order search/filter
export const orderSearchValidation = z.object({
  query: z.object({
    status: z
      .enum([
        'pending',
        'confirmed',
        'preparing',
        'shipped',
        'delivered',
        'cancelled'
      ])
      .optional(),

    paymentStatus: z.enum(['pending', 'paid']).optional(),

    area: areaEnum.optional(),

    paymentMethod: paymentMethodEnum.optional(),

    dateFrom: z
      .string()
      .datetime({ message: 'Invalid date format' })
      .optional(),

    dateTo: z.string().datetime({ message: 'Invalid date format' }).optional(),

    page: z
      .string()
      .regex(/^\d+$/, { message: 'Page must be a number' })
      .transform((val) => parseInt(val))
      .optional()
      .default('1'),

    limit: z
      .string()
      .regex(/^\d+$/, { message: 'Limit must be a number' })
      .transform((val) => parseInt(val))
      .optional()
      .default('10')
  })
})
