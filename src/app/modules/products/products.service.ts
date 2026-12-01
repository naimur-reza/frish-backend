/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from 'http-status'
import mongoose from 'mongoose'
import { sendImageToCloudinary } from '../../utils/sendImageToCloudinary'
import { GoogleGenerativeAI } from '@google/generative-ai'

import { Product } from './products.model'
import { MulterFile } from '../../types/global'
import { Category } from '../category/category.model'
import GenericError from '../../errors/GenericError'
import { generateSKU } from '../../utils/generateSku'
import { IProduct } from './products.interface'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const createProductIntoDB = async (
  data: IProduct,
  files: MulterFile[] | undefined
) => {
  const category = await Category.findById(data.category)
  if (!category) {
    throw new GenericError(httpStatus.NOT_FOUND, 'Category not found')
  }

  const sku = generateSKU(category.name, data.title)
  data.sku = sku

  if (files) {
    const uploadedImages: string[] = await Promise.all(
      files.map(async (f) => {
        const imageName = `${Date.now()}` // safer timestamp
        const path = f.path
        const { secure_url } = await sendImageToCloudinary(imageName, path)
        return secure_url as string
      })
    )

    data.images = uploadedImages
  }

  const res = await Product.create(data)
  return res
}

export const parentOptions = [
  { _id: 'fish', name: 'মাছ' },
  { _id: 'meat', name: 'মাংস' },
  { _id: 'vegetables', name: 'সবজি' },
  { _id: 'fruits', name: 'ফলমূল' },
  { _id: 'eggs', name: 'ডিম' },
  { _id: 'dairy', name: 'দুধজাত পণ্য' },
  { _id: 'grains', name: 'ধান্যজাত পণ্য' }
]

// API function for getting all products with filters
export const getAllProductsFromDB = async (query: {
  searchTerm?: string
  page?: number
  limit?: number
  category?: string
  parent?: string
  status?: string
  isFeatured?: boolean
  isFresh?: boolean
  cuttingOption?: string
  minPrice?: number
  maxPrice?: number
  sortBy?: string
  sortOrder?: string
}) => {
  const {
    searchTerm,
    page: pageParam = 1,
    limit: limitParam = 10,
    category,
    parent,
    status,
    isFeatured,
    isFresh,
    cuttingOption,
    minPrice,
    maxPrice,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = query

  const page = Math.max(Number(pageParam) || 1, 1)
  const limit = Math.max(Number(limitParam) || 10, 1)
  const skip = (page - 1) * limit

  const filter: any = {}

  /**
   * 🧩 Filter by parent (top-level category like "fish", "meat", etc.)
   */
  if (parent && parent !== 'all') {
    // Find all subcategories with that parent (parent is a string field)
    const subcategories = await Category.find({ parentId: parent }).select(
      '_id'
    )

    const categoryIds = subcategories.map((c) => c._id)

    // Include products whose category is in these subcategories
    if (categoryIds.length > 0) {
      filter.category = { $in: categoryIds }
    } else {
      // If no subcategories found, still allow direct products with this parent
      filter.parent = parent
    }
  }

  /**
   * 🧩 Direct category filter (overrides parent filter)
   */
  if (category && category !== 'all') {
    // Here category might be an ObjectId or string
    filter.category = category
  }

  // Status
  if (status && status !== 'all') filter.status = status
  if (isFeatured !== undefined) filter.isFeatured = isFeatured
  if (isFresh !== undefined) filter.isFresh = isFresh
  if (cuttingOption && cuttingOption !== 'all')
    filter.cuttingOption = cuttingOption

  // Price range
  if (minPrice || maxPrice) {
    filter['price.current'] = {}
    if (minPrice) filter['price.current'].$gte = Number(minPrice)
    if (maxPrice) filter['price.current'].$lte = Number(maxPrice)
  }

  // Search
  if (searchTerm) {
    filter.$or = [
      { title: { $regex: searchTerm, $options: 'i' } },
      { description: { $regex: searchTerm, $options: 'i' } },
      { sku: { $regex: searchTerm, $options: 'i' } }
    ]
  }

  // Sorting
  const sortOptions: Record<string, 1 | -1> = {}
  if (sortBy === 'price')
    sortOptions['price.current'] = sortOrder === 'asc' ? 1 : -1
  else if (sortBy === 'title') sortOptions.title = sortOrder === 'asc' ? 1 : -1
  else sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1

  // Query DB
  const [products, total] = await Promise.all([
    Product.find(filter)
      .skip(skip)
      .limit(limit)
      .sort(sortOptions)
      .populate('category'),
    Product.countDocuments(filter)
  ])

  const totalPages = Math.ceil(total / limit)

  return {
    products,
    total,
    totalPages,
    currentPage: page,
    limit,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  }
}

const getSingleProductFromDB = async (ProductId: string) => {
  const res = await Product.findById(ProductId)
  return res
}

const deleteProductFromDB = async (ProductId: string) => {
  const res = await Product.deleteOne({ _id: ProductId })
  return res
}

const updateProduct = async (
  data: IProduct,
  ProductId: string,
  file: MulterFile[] | undefined
) => {
  if (file && file.length > 0) {
    const uploadedImages: string[] = await Promise.all(
      file.map(async (f) => {
        const imageName = `${Date.now()}`
        const path = f.path
        const { secure_url } = await sendImageToCloudinary(imageName, path)
        return secure_url as string
      })
    )
    data.images = uploadedImages
  } else {
    // Keep existing images if no new file is uploaded
    const existingProduct = await Product.findById(ProductId).select('image')
    if (existingProduct?.images) {
      data.images = existingProduct.images
    }
  }

  const res = await Product.findOneAndUpdate(
    { _id: ProductId },
    { $set: data },
    { new: true }
  )
  return res
}

const reorderProduct = async (orders: { _id: string; serial: number }[]) => {
  console.log(`Processing reorder request for ${orders.length} products`)

  // Validate that all _id values are valid ObjectIds
  const validOrders = orders.filter((order) => {
    if (!mongoose.Types.ObjectId.isValid(order._id)) {
      console.warn(`Invalid ObjectId: ${order._id}`)
      return false
    }
    return true
  })

  if (validOrders.length === 0) {
    throw new Error('No valid product IDs provided for reordering')
  }

  if (validOrders.length !== orders.length) {
    console.warn(
      `Filtered out ${orders.length - validOrders.length} invalid ObjectIds`
    )
  }

  const bulkOps = validOrders.map((order) => ({
    updateOne: {
      filter: { _id: new mongoose.Types.ObjectId(order._id) },
      update: { $set: { serial: order.serial } }
    }
  }))

  try {
    const result = await Product.bulkWrite(bulkOps)
    console.log(`Successfully updated ${result.modifiedCount} products`)
    return result
  } catch (error) {
    console.error('Error during bulk update:', error)
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    throw new Error(`Failed to reorder products: ${errorMessage}`)
  }
}

const getFeaturedProducts = async () => {
  const res = await Product.find({ isFeatured: true })
  return res
}

const generateDescription = async (data: any) => {
  const { title = '', category = '' } = data
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

  const prompt = `
Generate only the Bangla product description (no intro or explanation).
Keep it short, friendly, and persuasive for a Bangladeshi audience.
Product details:
- Name: ${title}
- Category: ${category}
Write only the description itself — do not add any prefatory text like "এখানে একটি প্রস্তাবিত বর্ণনা রয়েছে:".
Highlight freshness, quality, and why it’s great for everyday cooking.
`

  const result = await model.generateContent(prompt)
  return { description: result.response.text() }
}

export const ProductService = {
  createProductIntoDB,
  getAllProductsFromDB,
  getSingleProductFromDB,
  deleteProductFromDB,
  updateProduct,
  getFeaturedProducts,
  reorderProduct,
  generateDescription
}
