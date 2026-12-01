import { Schema, model, Types } from 'mongoose'
import { IOrder } from './order.interface'

const orderSchema = new Schema<IOrder>(
  {
    userId: { type: String, required: false },
    orderId: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: false },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    area: {
      type: String,
      enum: ['insideDhaka', 'outsideDhaka'],
      required: true
    },

    paymentMethod: { type: String, enum: ['cod', 'online'], required: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending'
    },

    discount: { type: Number, default: 0 },
    couponCode: { type: String },
    couponDiscount: { type: Number, default: 0 },
    shippingCost: { type: Number, required: true },
    subTotal: { type: Number },
    total: { type: Number },

    products: [
      {
        productId: { type: Types.ObjectId, ref: 'Product', required: true },
        title: { type: String, required: true },
        unitPrice: { type: Number, required: true },
        quantity: { type: Number, required: true },
        totalPrice: { type: Number },
        cuttingOption: {
          type: String,
          enum: ['whole', 'cleaned', 'cut pieces'],
          required: false
        },
        weightPerUnit: { type: Number, required: false },
        selectedWeight: { type: Number, required: false },
        variant: { type: String, required: false }
      }
    ],

    isDeleted: { type: Boolean, default: false },
    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'preparing',
        'shipped',
        'delivered',
        'cancelled'
      ],
      default: 'pending'
    },

    placedAt: { type: Date },
    confirmedAt: { type: Date },
    shippedAt: { type: Date },
    deliveredAt: { type: Date },
    cancelledAt: { type: Date },
    notes: { type: String },
    assignedDelivery: { type: String }
  },
  { timestamps: true }
)

// Pre-save hook to set placedAt if not already set
orderSchema.pre('save', function (next) {
  if (!this.placedAt) {
    this.placedAt = new Date()
  }

  this.subTotal = this.products.reduce((acc, item) => {
    const quantity = item.quantity || 0
    const price = item.unitPrice || 0
    return acc + quantity * price
  }, 0)

  this.total =
    this.subTotal +
    (this.shippingCost || 0) -
    (this.discount || 0) -
    (this.couponDiscount || 0)

  next()
})

export const Order = model<IOrder>('Order', orderSchema)
