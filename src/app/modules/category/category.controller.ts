import catchAsync from '../../utils/catchAsync'
import sendResponse from '../../utils/sendResponse'
import { CategoryService } from './category.service'
import httpStatus from 'http-status'

const createCategory = catchAsync(async (req, res) => {
  const data = req.body
  const file = req.file as Express.Multer.File

  const result = await CategoryService.createCategoryIntoDB(data, file)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Category created successfully',
    data: result
  })
})

const getAllCategories = catchAsync(async (req, res) => {
  const {parentId} = req.params
  const result = await CategoryService.getAllCategoriesFromDB(parentId)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Categories retrieved successfully',
    data: result
  })
})

const getAllBrands = catchAsync(async (req, res) => {
  const result = await CategoryService.getAllBrands()
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Brands retrieved successfully',
    data: result
  })
})

const getSingleCategory = catchAsync(async (req, res) => {
  const { id } = req.params
  const result = await CategoryService.getSingleCategoryFromDB(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Category retrieved successfully',
    data: result
  })
})

const updateCategory = catchAsync(async (req, res) => {
  const { id } = req.params
  const data = req.body
  const file = req.file as Express.Multer.File

  const result = await CategoryService.updateCategory(data, id, file)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Category updated successfully',
    data: result
  })
})

const deleteCategory = catchAsync(async (req, res) => {
  const { id } = req.params
  const result = await CategoryService.deleteCategoryFromDB(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Category deleted successfully',
    data: result
  })
})

const reorderCategory = catchAsync(async (req, res) => {
  const data = req.body
  const result = await CategoryService.reorderCategoriesInDB(data)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Reorder updated successfully',
    data: result
  })
})

export const CategoryController = {
  createCategory,
  getAllCategories,
  getSingleCategory,
  updateCategory,
  deleteCategory,
  getAllBrands,
  reorderCategory
}
