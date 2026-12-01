import { Types } from 'mongoose'

export interface IOrder {
  userId?: string
  orderId: string
  name: string
  email: string
  phone: string
  address: string
  area: 'insideDhaka' | 'outsideDhaka'
  paymentMethod: 'cod' | 'online'
  paymentStatus: 'pending' | 'paid'
  discount?: number
  couponCode?: string
  couponDiscount?: number
  shippingCost: number
  subTotal: number
  total: number
  isDeleted?: boolean
  products: {
    productId: Types.ObjectId
    title: string
    quantity: number
    selectedWeight: number
    unitPrice: number
    totalPrice?: number
    cuttingOption?: string
    weightPerUnit?: number
    variant?: string
  }[]

  status:
    | 'pending'
    | 'confirmed'
    | 'preparing'
    | 'shipped'
    | 'delivered'
    | 'cancelled'
  placedAt: Date
  confirmedAt?: Date
  shippedAt?: Date
  deliveredAt?: Date
  cancelledAt?: Date
  notes?: string
  assignedDelivery?: string
}
