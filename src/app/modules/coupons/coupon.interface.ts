import { Types } from 'mongoose'

export interface ICoupon {
  _id?: string
  code: string
  description?: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  minimumAmount?: number
  maximumDiscount?: number
  usageLimit?: number
  usedCount: number
  isActive: boolean
  validFrom: Date
  validUntil: Date
  applicableProducts?: Types.ObjectId[]
  applicableCategories?: Types.ObjectId[]
  createdAt?: Date
  updatedAt?: Date
}

export interface CreateCouponRequest {
  code: string
  description?: string
  discountType: 'percentage' | 'fixed'
  discountValue: number
  minimumAmount?: number
  maximumDiscount?: number
  usageLimit?: number
  isActive: boolean
  validFrom: Date
  validUntil: Date
  applicableProducts?: string[]
  applicableCategories?: string[]
}

export interface UpdateCouponRequest extends Partial<CreateCouponRequest> {
  _id: string
}

export interface CouponValidationResult {
  isValid: boolean
  discountAmount: number
  message?: string
  coupon?: ICoupon
}

export interface CouponStats {
  totalCoupons: number
  activeCoupons: number
  expiredCoupons: number
  totalUsage: number
}
