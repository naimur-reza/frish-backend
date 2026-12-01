import mongoose from 'mongoose'
import { ICoupon } from './coupon.interface'

const couponSchema = new mongoose.Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    description: { type: String },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0
    },
    minimumAmount: {
      type: Number,
      min: 0
    },
    maximumDiscount: {
      type: Number,
      min: 0
    },
    usageLimit: {
      type: Number,
      min: 1
    },
    usedCount: {
      type: Number,
      default: 0,
      min: 0
    },
    isActive: {
      type: Boolean,
      default: true
    },
    validFrom: {
      type: Date,
      required: true
    },
    validUntil: {
      type: Date,
      required: true
    },
    applicableProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
      }
    ],
    applicableCategories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
      }
    ]
  },
  { timestamps: true }
)

// Indexes for better performance
couponSchema.index({ isActive: 1 })
couponSchema.index({ validFrom: 1, validUntil: 1 })
couponSchema.index({ usedCount: 1 })

// Pre-save middleware to validate dates
couponSchema.pre('save', function (next) {
  if (this.validFrom >= this.validUntil) {
    return next(new Error('Valid from date must be before valid until date'))
  }

  if (this.discountType === 'percentage' && this.discountValue > 100) {
    return next(new Error('Percentage discount cannot exceed 100%'))
  }

  next()
})

// Virtual for checking if coupon is expired
couponSchema.virtual('isExpired').get(function () {
  const now = new Date()
  return now < this.validFrom || now > this.validUntil
})

// Virtual for checking if usage limit is reached
couponSchema.virtual('isUsageLimitReached').get(function () {
  return this.usageLimit && this.usedCount >= this.usageLimit
})

export const Coupon = mongoose.model<ICoupon>('Coupon', couponSchema)
