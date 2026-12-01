import { Router } from 'express'
import validateRequest from '../../middlewares/validateRequest'
import {
  createOrderValidation,
  validateCouponValidation
} from './oder.validation'
import { OrderController } from './order.controller'
import { auth } from '../../middlewares/auth'
import { userRole } from '../../constant/userRole'

const router = Router()

router.post(
  '/',
  // auth(userRole.SUPER_ADMIN, userRole.ADMIN, userRole.MODERATOR),
  validateRequest(createOrderValidation),
  OrderController.createOrder
)

router.get(
  '/',
  auth(userRole.SUPER_ADMIN, userRole.ADMIN, userRole.MODERATOR),
  OrderController.getAllOrders
)

router.get(
  '/:id',
  // auth(userRole.SUPER_ADMIN, userRole.ADMIN, userRole.MODERATOR),
  OrderController.getSingleOrder
)
router.patch(
  '/status/:id',
  auth(userRole.SUPER_ADMIN, userRole.ADMIN, userRole.MODERATOR),
  OrderController.updateOrderStatus
)
router.patch('/payment-status/:id', OrderController.updatePaymentStatus)

// Coupon validation endpoint
router.post(
  '/validate-coupon',
  validateRequest(validateCouponValidation),
  OrderController.validateCoupon
)

router.delete('/:id', OrderController.deleteOrder)

export const OrderRoutes = router
