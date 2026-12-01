import mongoose from 'mongoose'
import { IProduct } from './products.interface'

const productSchema = new mongoose.Schema<IProduct>(
  {
    title: { type: String, required: true },
    sku: { type: String, required: true },

    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },

    description: { type: String },
    images: [{ type: String }],
    cuttingOption: {
      type: String,
      enum: ['whole', 'cleaned', 'cut pieces']
    },
    weightPerUnit: { type: Number, required: false },
    isWeightBased: { type: Boolean, default: false },
    minOrderWeight: { type: Number, required: false }, // e.g., 100 grams
    maxOrderWeight: { type: Number, required: false }, // e.g., 100 grams
    unit: { type: String },
    isFresh: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    price: {
      original: { type: Number, required: true },
      current: { type: Number, required: true },
      discountPercent: { type: Number, default: 0 }
    },
    totalStock: { type: Number, default: 0 },
    totalSold: { type: Number, default: 0 },
    weightVariants: [
      {
        maxQty: { type: Number, default: 0 },
        minQty: { type: Number, default: 0 },
        weightPerUnit: { type: Number, default: 0 }
      }
    ],

    status: {
      type: String,
      enum: ['active', 'inactive', 'draft'],
      default: 'active'
    }
  },
  { timestamps: true }
)

productSchema.pre('save', function (next) {
  if (this.price.original && this.price.current) {
    this.price.discountPercent = Math.round(
      ((this.price.original - this.price.current) / this.price.original) * 100
    )
  }
  next()
})

productSchema.index({ sku: 1 }, { unique: true })
productSchema.index({ category: 1 })
productSchema.index({ status: 1 })
productSchema.index({ title: 'text', description: 'text' })

export const Product = mongoose.model('Product', productSchema)
