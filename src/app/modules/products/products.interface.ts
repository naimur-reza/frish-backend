import { Types } from 'mongoose'

export interface IProduct {
  title: string
  category?: Types.ObjectId
  description?: string
  sku: string
  images?: string[]
  price: {
    original: number
    current: number
    discountPercent?: number
  }
  weightPerUnit?: number
  isWeightBased?: boolean
  minOrderWeight?: number // e.g., 100 grams
  maxOrderWeight?: number // optional, e.g., 5kg max
  weightVariants?: {
    minQty: number
    maxQty: number
  }
  unit?: string
  isFresh?: boolean
  isFeatured?: boolean
  cuttingOption?: 'whole' | 'cleaned' | 'cut pieces'
  totalStock: number
  totalSold?: number
  status?: 'active' | 'inactive' | 'draft'
  createdAt?: Date
  updatedAt?: Date
}
