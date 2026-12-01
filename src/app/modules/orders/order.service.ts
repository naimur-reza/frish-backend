import GenericError from '../../errors/GenericError'
import { Product } from '../products/products.model'
import { IOrder } from './order.interface'
import { Order } from './order.model'
import { couponService } from '../coupons/coupon.service'
import { FilterQuery } from 'mongoose'
import { sendOrderNotificationToAdmin } from '../../services/emailService'

const createOrder = async (orderData: IOrder) => {
  if (!orderData.products) {
    throw new GenericError(400, 'No products provided')
  }

  const productIds = orderData.products.map((p) => p.productId)
  const productsFromDB = await Product.find({ _id: { $in: productIds } })

  if (productsFromDB.length !== orderData.products.length) {
    throw new GenericError(404, 'One or more products are invalid')
  }

  // Calculate subtotal first
  let subTotal = 0
  orderData.products = orderData.products.map((item) => {
    const product = productsFromDB.find(
      (p) => p._id.toString() === item.productId.toString()
    )

    if (!product) {
      throw new GenericError(404, `Product not found: ${item.productId}`)
    }

    if (item.quantity > product.totalStock) {
      throw new GenericError(
        400,
        `Insufficient stock for product: ${product.title}`
      )
    }

    const totalPrice = product.price.current * item.quantity
    subTotal += totalPrice

    product.totalStock -= item.quantity
    product.totalSold! += item.quantity
    product.save()

    return {
      productId: product._id,
      title: product.title,
      unitPrice: product.price.current,
      quantity: item.quantity,
      totalPrice,
      cuttingOption: item.cuttingOption,
      selectedWeight: item.selectedWeight,
      variant: item.variant,
      weightPerUnit: product.weightPerUnit
    }
  })

  // Validate coupon if provided
  let couponDiscount = 0
  if (orderData.couponCode) {
    const productIds = orderData.products.map((p) => p.productId.toString())
    const categoryIds = productsFromDB
      .map((p) => p.category?.toString())
      .filter(Boolean) as string[]

    const couponValidation = await couponService.validateCouponCode(
      orderData.couponCode,
      subTotal,
      productIds,
      categoryIds
    )

    if (!couponValidation.isValid) {
      throw new GenericError(400, couponValidation.message || 'Invalid coupon')
    }

    couponDiscount = couponValidation.discountAmount
    orderData.couponDiscount = couponDiscount

    // Apply coupon usage
    if (couponValidation.coupon) {
      await couponService.applyCoupon(couponValidation.coupon._id!)
    }
  }

  // Set subtotal
  orderData.subTotal = subTotal
  orderData.orderId = `ORD-${Date.now()}`

  const order = new Order(orderData)

  sendOrderNotificationToAdmin({
    orderId: order.orderId,
    customerName: orderData.name,
    customerEmail: orderData.email,
    customerPhone: orderData.phone,
    products: order.products,
    subTotal: orderData.subTotal,
    couponDiscount: orderData.couponDiscount,
    deliveryCharge: orderData.shippingCost,
    totalAmount: orderData.total,
    shippingAddress: orderData.address,
    orderDate: new Date()
  })

  return order.save()
}

const getAllOrdersFromDB = async (query: {
  orderId?: string
  searchTerm?: string
  page?: number
  limit?: number
  status?: string
  paymentStatus?: string
  paymentMethod?: string
  area?: string
  minTotal?: number
  maxTotal?: number
  sortBy?: string
  sortOrder?: string
}) => {
  const {
    searchTerm,
    page: pageParam = 1,
    limit: limitParam = 10,
    status,
    paymentStatus,
    paymentMethod,
    area,
    minTotal,
    maxTotal,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = query

  const page = Math.max(Number(pageParam) || 1, 1)
  const limit = Math.max(Number(limitParam) || 10, 1)

  const skip = (page - 1) * limit

  const filter: FilterQuery<IOrder> = { isDeleted: false }

  // Status filter
  if (status && status !== 'all') {
    filter.status = status
  }

  // Payment status filter
  if (paymentStatus && paymentStatus !== 'all') {
    filter.paymentStatus = paymentStatus
  }

  // Payment method filter
  if (paymentMethod && paymentMethod !== 'all') {
    filter.paymentMethod = paymentMethod
  }

  // Area filter
  if (area && area !== 'all') {
    filter.area = area
  }

  // Total amount range filter
  if (minTotal || maxTotal) {
    filter.total = {}
    if (minTotal) {
      filter.total.$gte = Number(minTotal)
    }
    if (maxTotal) {
      filter.total.$lte = Number(maxTotal)
    }
  }

  // Search across relevant fields
  if (searchTerm) {
    filter.$or = [
      { name: { $regex: searchTerm, $options: 'i' } },
      { orderId: { $regex: searchTerm, $options: 'i' } },
      { email: { $regex: searchTerm, $options: 'i' } },
      { phone: { $regex: searchTerm, $options: 'i' } },
      { address: { $regex: searchTerm, $options: 'i' } },
      { 'products.title': { $regex: searchTerm, $options: 'i' } },
      { couponCode: { $regex: searchTerm, $options: 'i' } },
      { notes: { $regex: searchTerm, $options: 'i' } }
    ]
  }

  // Sort options
  const sortOptions: Record<string, 1 | -1> = {}
  if (sortBy === 'total') {
    sortOptions.total = sortOrder === 'asc' ? 1 : -1
  } else if (sortBy === 'name') {
    sortOptions.name = sortOrder === 'asc' ? 1 : -1
  } else if (sortBy === 'placedAt') {
    sortOptions.placedAt = sortOrder === 'asc' ? 1 : -1
  } else {
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .skip(skip)
      .limit(limit)
      .sort(sortOptions)
      .populate('products.productId'),
    Order.countDocuments(filter)
  ])

  const totalPages = Math.ceil(total / limit)

  return {
    orders,
    total,
    totalPages,
    currentPage: page,
    limit,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  }
}

const softDeleteOrder = (orderId: string) => {
  return Order.findByIdAndUpdate(orderId, { isDeleted: true }, { new: true })
}

const updatePaymentStatus = (orderId: string, paymentStatus: string) => {
  return Order.findByIdAndUpdate(orderId, { paymentStatus }, { new: true })
}

const updateOrderStatus = (orderId: string, status: string) => {
  return Order.findByIdAndUpdate(orderId, { status }, { new: true })
}

const getSingleOrder = (orderId: string) => {
  return Order.findOne({ orderId })
}

export const orderService = {
  createOrder,
  getAllOrdersFromDB,
  softDeleteOrder,
  updateOrderStatus,
  getSingleOrder,
  updatePaymentStatus
}
