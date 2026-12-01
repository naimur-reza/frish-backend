import { Router } from 'express'
import validateRequest from '../../middlewares/validateRequest'
import {
  createCouponValidation,
  updateCouponValidation,
  toggleCouponStatusValidation,
  validateCouponCodeValidation
} from './coupon.validation'
import { CouponController } from './coupon.controller'

const router = Router()

// Create new coupon
router.post(
  '/',
  validateRequest(createCouponValidation),
  CouponController.createCoupon
)

// Get all coupons
router.get('/', CouponController.getAllCoupons)

// Get coupon statistics
router.get('/stats', CouponController.getCouponStats)

// Validate coupon code
router.post(
  '/validate',
  validateRequest(validateCouponCodeValidation),
  CouponController.validateCouponCode
)

// Get single coupon by ID
router.get('/:id', CouponController.getCouponById)

// Update coupon
router.put(
  '/:id',
  validateRequest(updateCouponValidation),
  CouponController.updateCoupon
)

// Toggle coupon status
router.patch(
  '/:id/toggle-status',
  validateRequest(toggleCouponStatusValidation),
  CouponController.toggleCouponStatus
)

// Delete coupon
router.delete('/:id', CouponController.deleteCoupon)

export const CouponRoutes = router
