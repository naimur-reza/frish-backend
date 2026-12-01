import { Request, Response } from 'express'
import { couponService } from './coupon.service'

import catchAsync from '../../utils/catchAsync'
import GenericError from '../../errors/GenericError'
import sendResponse from '../../utils/sendResponse'

const createCoupon = catchAsync(async (req: Request, res: Response) => {
  const coupon = await couponService.createCoupon(req.body)

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Coupon created successfully',
    data: coupon
  })
})

const getAllCoupons = catchAsync(async (req: Request, res: Response) => {
  const coupons = await couponService.getAllCoupons()

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Coupons retrieved successfully',
    data: coupons
  })
})

const getCouponById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const coupon = await couponService.getCouponById(id)

  if (!coupon) {
    throw new GenericError(404, 'Coupon not found')
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Coupon retrieved successfully',
    data: coupon
  })
})

const updateCoupon = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const coupon = await couponService.updateCoupon(id, req.body)

  if (!coupon) {
    throw new GenericError(404, 'Coupon not found')
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Coupon updated successfully',
    data: coupon
  })
})

const deleteCoupon = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const coupon = await couponService.deleteCoupon(id)

  if (!coupon) {
    throw new GenericError(404, 'Coupon not found')
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Coupon deleted successfully',
    data: coupon
  })
})

const toggleCouponStatus = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const { isActive } = req.body

  const coupon = await couponService.toggleCouponStatus(id, isActive)

  if (!coupon) {
    throw new GenericError(404, 'Coupon not found')
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: `Coupon ${isActive ? 'activated' : 'deactivated'} successfully`,
    data: coupon
  })
})

const validateCouponCode = catchAsync(async (req: Request, res: Response) => {
  const { code, orderAmount, productIds, categoryIds } = req.body

  const validationResult = await couponService.validateCouponCode(
    code,
    orderAmount,
    productIds,
    categoryIds
  )

  const statusCode = validationResult.isValid ? 200 : 400

  sendResponse(res, {
    statusCode,
    success: validationResult.isValid,
    message: validationResult.message,
    data: {
      isValid: validationResult.isValid,
      discountAmount: validationResult.discountAmount,
      coupon: validationResult.coupon
    }
  })
})

const getCouponStats = catchAsync(async (req: Request, res: Response) => {
  const stats = await couponService.getCouponStats()

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Coupon statistics retrieved successfully',
    data: stats
  })
})

export const CouponController = {
  createCoupon,
  getAllCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
  toggleCouponStatus,
  validateCouponCode,
  getCouponStats
}
