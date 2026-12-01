import catchAsync from '../../utils/catchAsync'
import sendResponse from '../../utils/sendResponse'
import httpStatus from 'http-status'
import { ProductService } from './products.service'

const createProduct = catchAsync(async (req, res) => {
  const data = req.body
  const file = req.files as Express.Multer.File[]
  const result = await ProductService.createProductIntoDB(data, file)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Product created successfully',
    data: result
  })
})

const getAllProducts = catchAsync(async (req, res) => {
  const result = await ProductService.getAllProductsFromDB(req.query)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Products retrieved successfully',
    meta: {
      total: result.total,
      totalPages: result.totalPages,
      currentPage: result.currentPage,
      limit: result.limit,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage
    },
    data: result.products
  })
})

const getSingleProduct = catchAsync(async (req, res) => {
  const { id } = req.params
  const result = await ProductService.getSingleProductFromDB(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Product retrieved successfully',
    data: result
  })
})

const updateProduct = catchAsync(async (req, res) => {
  const { id } = req.params
  const data = req.body
  const file = req.files as Express.Multer.File[]
  const result = await ProductService.updateProduct(data, id, file)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Product updated successfully',
    data: result
  })
})

const deleteProduct = catchAsync(async (req, res) => {
  const { id } = req.params
  const result = await ProductService.deleteProductFromDB(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Product deleted successfully',
    data: result
  })
})

const reorderProducts = catchAsync(async (req, res) => {
  const data = req.body

  // Debug logging
  console.log('Reorder request received:', {
    bodySize: JSON.stringify(data).length,
    bodyKeys: Object.keys(data),
    isArray: Array.isArray(data),
    dataLength: Array.isArray(data) ? data.length : 'Not an array'
  })

  const result = await ProductService.reorderProduct(data)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Product reordered successfully',
    data: result
  })
})

// Simple position swap for two products
// const swapProductPositions = catchAsync(async (req, res) => {
//   const { product1Id, product2Id } = req.body

//   console.log('Position swap request received:', {
//     product1Id,
//     product2Id,
//     bodySize: JSON.stringify(req.body).length
//   });

//   const result = await ProductService.swapProductPositions(product1Id, product2Id)

//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Product positions swapped successfully',
//     data: result
//   })
// })

const getFeaturedProducts = catchAsync(async (req, res) => {
  const result = await ProductService.getFeaturedProducts()
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Featured products retrieved successfully',
    data: result
  })
})

const generateDescription = catchAsync(async (req, res) => {
  const data = req.body
  const result = await ProductService.generateDescription(data)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Description generated successfully',
    data: result
  })
})

export const ProductController = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  reorderProducts,
  generateDescription
}
