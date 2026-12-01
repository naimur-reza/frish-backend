import mongoose from 'mongoose'
import { Product } from '../products/products.model'
import { ICategory } from './category.interface'
import { Category } from './category.model'
import { MulterFile } from '../../types/global'
import { sendImageToCloudinary } from '../../utils/sendImageToCloudinary'

const createCategoryIntoDB = async (data: ICategory, file?: MulterFile) => {
  if (file) {
    const imageName = `${Date.now()}`
    const path = file.path
    const { secure_url } = await sendImageToCloudinary(imageName, path)
    data.image = secure_url as string
  }

  // Optional parentId support
  const payload = {
    name: data.name,
    image: data.image || '',
    parentId: data.parentId || null
  }

  const category = await Category.create(payload)
  return category
}

  const getAllCategoriesFromDB = async (parentId?: string) => {
  const matchStage = parentId
    ? { $match: { parentId: new mongoose.Types.ObjectId(parentId) } }
    : { $match: {} }

  const categories = await Category.aggregate([
    matchStage,
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: 'category',
        as: 'products'
      }
    },
    {
      $addFields: {
        itemCount: { $size: '$products' }
      }
    },
    {
      $project: {
        products: 0
      }
    },
    { $sort: { order: 1 } }
  ])

  return categories
}


const getSingleCategoryFromDB = async (categoryId: string) => {
  const res = await Category.findById(categoryId)
  return res
}

const deleteCategoryFromDB = async (categoryId: string) => {
  const res = await Category.deleteOne({ _id: categoryId })
  return res
}

const updateCategory = async (
  data: Partial<ICategory>,
  categoryId: string,
  file?: MulterFile
) => {
  // Create update data object
  const updateData: Partial<ICategory> = { ...data }

  // Handle image upload if file is provided
  if (file) {
    const imageName = `${Date.now()}`
    const path = file.path
    const { secure_url } = await sendImageToCloudinary(imageName, path)
    updateData.image = secure_url as string
  } else {
    // If no new file is uploaded, remove image from update data if it's an empty object
    if (
      typeof data.image === 'object' &&
      Object.keys(data.image).length === 0
    ) {
      delete updateData.image
    }
  }

  const res = await Category.findOneAndUpdate(
    { _id: categoryId },
    { $set: updateData },
    { new: true }
  )
  return res
}

const reorderCategoriesInDB = async (payload: { orderedIds: string[] }) => {
  const { orderedIds } = payload

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    throw new Error('Invalid orderedIds')
  }

  try {
    // Create bulk operations
    const bulkOps = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(id) },
        update: { $set: { order: index } }
      }
    }))

    // Execute bulk update
    const result = await Category.bulkWrite(bulkOps)
    console.log('Bulk update result:', result)

    const updatedCategories = await Category.find().sort({ order: 1 })
    return updatedCategories
  } catch (error) {
    console.error('Error in bulk reorder:', error)
    throw error
  }
}
export const getAllBrands = async () => {
  const brands = await Product.distinct('brand')
  return brands
}

export const CategoryService = {
  createCategoryIntoDB,
  getAllCategoriesFromDB,
  getSingleCategoryFromDB,
  deleteCategoryFromDB,
  updateCategory,
  getAllBrands,
  reorderCategoriesInDB
}
