/* eslint-disable @typescript-eslint/no-explicit-any */
import GenericError from '../../errors/GenericError'
import { Coupon } from './coupon.model'
import {
  ICoupon,
  CreateCouponRequest,
  CouponValidationResult,
  CouponStats
} from './coupon.interface'
import { Types } from 'mongoose'

const createCoupon = async (
  couponData: CreateCouponRequest
): Promise<ICoupon> => {
  // Check if coupon code already exists
  const existingCoupon = await Coupon.findOne({
    code: couponData.code.toUpperCase()
  })
  if (existingCoupon) {
    throw new GenericError(400, 'Coupon code already exists')
  }

  // Convert string IDs to ObjectIds
  const applicableProducts = couponData.applicableProducts?.map(
    (id) => new Types.ObjectId(id)
  )
  const applicableCategories = couponData.applicableCategories?.map(
    (id) => new Types.ObjectId(id)
  )

  const coupon = new Coupon({
    ...couponData,
    code: couponData.code.toUpperCase(),
    applicableProducts,
    applicableCategories,
    usedCount: 0
  })

  return coupon.save()
}

const getAllCoupons = async (): Promise<ICoupon[]> => {
  return Coupon.find()
    .populate('applicableProducts', 'title sku')
    .populate('applicableCategories', 'name')
    .sort({ createdAt: -1 })
}

const getCouponById = async (couponId: string): Promise<ICoupon | null> => {
  if (!Types.ObjectId.isValid(couponId)) {
    throw new GenericError(400, 'Invalid coupon ID')
  }

  return Coupon.findById(couponId)
    .populate('applicableProducts', 'title sku')
    .populate('applicableCategories', 'name')
}

const updateCoupon = async (
  couponId: string,
  updateData: Partial<CreateCouponRequest>
): Promise<ICoupon | null> => {
  if (!Types.ObjectId.isValid(couponId)) {
    throw new GenericError(400, 'Invalid coupon ID')
  }

  const coupon = await Coupon.findById(couponId)
  if (!coupon) {
    throw new GenericError(404, 'Coupon not found')
  }

  // Check if new code conflicts with existing coupons
  if (updateData.code && updateData.code.toUpperCase() !== coupon.code) {
    const existingCoupon = await Coupon.findOne({
      code: updateData.code.toUpperCase(),
      _id: { $ne: couponId }
    })
    if (existingCoupon) {
      throw new GenericError(400, 'Coupon code already exists')
    }
  }

  // Convert string IDs to ObjectIds if provided
  if (updateData.applicableProducts) {
    updateData.applicableProducts = updateData.applicableProducts.map(
      (id) => new Types.ObjectId(id)
    ) as any
  }
  if (updateData.applicableCategories) {
    updateData.applicableCategories = updateData.applicableCategories.map(
      (id) => new Types.ObjectId(id)
    ) as any
  }

  return Coupon.findByIdAndUpdate(
    couponId,
    {
      ...updateData,
      ...(updateData.code && { code: updateData.code.toUpperCase() })
    },
    { new: true, runValidators: true }
  )
    .populate('applicableProducts', 'title sku')
    .populate('applicableCategories', 'name')
}

const deleteCoupon = async (couponId: string): Promise<ICoupon | null> => {
  if (!Types.ObjectId.isValid(couponId)) {
    throw new GenericError(400, 'Invalid coupon ID')
  }

  const coupon = await Coupon.findById(couponId)
  if (!coupon) {
    throw new GenericError(404, 'Coupon not found')
  }

  return Coupon.findByIdAndDelete(couponId)
}

const toggleCouponStatus = async (
  couponId: string,
  isActive: boolean
): Promise<ICoupon | null> => {
  if (!Types.ObjectId.isValid(couponId)) {
    throw new GenericError(400, 'Invalid coupon ID')
  }

  return Coupon.findByIdAndUpdate(couponId, { isActive }, { new: true })
    .populate('applicableProducts', 'title sku')
    .populate('applicableCategories', 'name')
}

const validateCouponCode = async (
  code: string,
  orderAmount: number,
  productIds?: string[],
  categoryIds?: string[]
): Promise<CouponValidationResult> => {
  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true
  })

  if (!coupon) {
    return {
      isValid: false,
      discountAmount: 0,
      message: 'Invalid coupon code'
    }
  }

  // Check if coupon is expired
  console.log('coupon.validFrom', coupon.validFrom)
  console.log('coupon.validUntil', coupon.validUntil)
  const now = new Date()
  console.log('now', now)
  console.log('now < coupon.validFrom', now < coupon.validFrom)
  console.log('now > coupon.validUntil', now > coupon.validUntil)
  if (now < coupon.validFrom || now > coupon.validUntil) {
    return {
      isValid: false,
      discountAmount: 0,
      message: 'Coupon has expired'
    }
  }

  // Check usage limit
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return {
      isValid: false,
      discountAmount: 0,
      message: 'Coupon usage limit has been reached'
    }
  }

  // Check minimum amount requirement
  if (coupon.minimumAmount && orderAmount < coupon.minimumAmount) {
    return {
      isValid: false,
      discountAmount: 0,
      message: `Minimum order amount of ${coupon.minimumAmount} is required for this coupon`
    }
  }

  // Check product restrictions
  if (coupon.applicableProducts && coupon.applicableProducts.length > 0) {
    if (
      !productIds ||
      !productIds.some((id) =>
        coupon.applicableProducts!.some((pid) => pid.toString() === id)
      )
    ) {
      return {
        isValid: false,
        discountAmount: 0,
        message: 'This coupon is not applicable to the selected products'
      }
    }
  }

  // Check category restrictions
  if (coupon.applicableCategories && coupon.applicableCategories.length > 0) {
    if (
      !categoryIds ||
      !categoryIds.some((id) =>
        coupon.applicableCategories!.some((cid) => cid.toString() === id)
      )
    ) {
      return {
        isValid: false,
        discountAmount: 0,
        message: 'This coupon is not applicable to the selected categories'
      }
    }
  }

  // Calculate discount amount
  let discountAmount = 0
  if (coupon.discountType === 'percentage') {
    discountAmount = (orderAmount * coupon.discountValue) / 100
    if (coupon.maximumDiscount && discountAmount > coupon.maximumDiscount) {
      discountAmount = coupon.maximumDiscount
    }
  } else {
    discountAmount = coupon.discountValue
    if (discountAmount > orderAmount) {
      discountAmount = orderAmount
    }
  }

  return {
    isValid: true,
    discountAmount,
    message: `Coupon applied successfully! You saved ${discountAmount.toFixed(2)}`,
    coupon
  }
}

const applyCoupon = async (couponId: string): Promise<ICoupon | null> => {
  if (!Types.ObjectId.isValid(couponId)) {
    throw new GenericError(400, 'Invalid coupon ID')
  }

  return Coupon.findByIdAndUpdate(
    couponId,
    { $inc: { usedCount: 1 } },
    { new: true }
  )
}

const getCouponStats = async (): Promise<CouponStats> => {
  const now = new Date()

  const [totalCoupons, activeCoupons, expiredCoupons, totalUsage] =
    await Promise.all([
      Coupon.countDocuments(),
      Coupon.countDocuments({
        isActive: true,
        validFrom: { $lte: now },
        validUntil: { $gte: now }
      }),
      Coupon.countDocuments({
        $or: [{ validUntil: { $lt: now } }, { isActive: false }]
      }),
      Coupon.aggregate([
        { $group: { _id: null, total: { $sum: '$usedCount' } } }
      ])
    ])

  return {
    totalCoupons,
    activeCoupons,
    expiredCoupons,
    totalUsage: totalUsage[0]?.total || 0
  }
}

export const couponService = {
  createCoupon,
  getAllCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
  toggleCouponStatus,
  validateCouponCode,
  applyCoupon,
  getCouponStats
}
