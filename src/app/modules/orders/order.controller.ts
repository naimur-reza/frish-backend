import catchAsync from '../../utils/catchAsync'
import sendResponse from '../../utils/sendResponse'
import httpStatus from 'http-status'
import { orderService } from './order.service'
import { couponService } from '../coupons/coupon.service'

const createOrder = catchAsync(async (req, res) => {
  const data = req.body
  console.log('Order Data:', data)
  const result = await orderService.createOrder(data)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order created successfully',
    data: result
  })
})

const getAllOrders = catchAsync(async (req, res) => {
  const result = await orderService.getAllOrdersFromDB(req.query)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Orders retrieved successfully',
    meta: {
      total: result.total,
      totalPages: result.totalPages,
      currentPage: result.currentPage,
      limit: result.limit,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage
    },
    data: result.orders
  })
})

// const deleteOrder = catchAsync(async (req, res) => {
//   const { id } = req.params
//   const data = req.body

//   const result = await orderService.softDeleteOrder(data, id)
//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Order updated successfully',
//     data: result
//   })
// })

const deleteOrder = catchAsync(async (req, res) => {
  const { id } = req.params
  const result = await orderService.softDeleteOrder(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order deleted successfully',
    data: result
  })
})

const updateOrderStatus = catchAsync(async (req, res) => {
  const { id } = req.params
  const { status } = req.body
  const result = await orderService.updateOrderStatus(id, status)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order status updated successfully',
    data: result
  })
})

const updatePaymentStatus = catchAsync(async (req, res) => {
  const { id } = req.params
  const { paymentStatus } = req.body
  const result = await orderService.updatePaymentStatus(id, paymentStatus)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Payment status updated successfully',
    data: result
  })
})
const getSingleOrder = catchAsync(async (req, res) => {
  const { id } = req.params
  const result = await orderService.getSingleOrder(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order retrieved successfully',
    data: result
  })
})

const validateCoupon = catchAsync(async (req, res) => {
  const { code, orderAmount, productIds, categoryIds } = req.body

  const validationResult = await couponService.validateCouponCode(
    code,
    orderAmount,
    productIds,
    categoryIds
  )

  const statusCode = validationResult.isValid
    ? httpStatus.OK
    : httpStatus.BAD_REQUEST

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

export const OrderController = {
  createOrder,
  getAllOrders,
  deleteOrder,
  updateOrderStatus,
  getSingleOrder,
  validateCoupon,
  updatePaymentStatus
}
