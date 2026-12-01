import { Router } from 'express'
import { upload } from '../../utils/sendImageToCloudinary'
import { parseFile } from '../../utils/parseFile'
import validateRequest from '../../middlewares/validateRequest'
import { auth } from '../../middlewares/auth'
import { userRole } from '../../constant/userRole'

import { ProductController } from './products.controller'
import {
  createProductValidation,
  updateProductValidation,
  getProductsQueryValidation
} from './products.validation'

const router = Router()

router.post(
  '/',
  // auth(userRole.SUPER_ADMIN, userRole.ADMIN, userRole.MODERATOR),
  upload.array('files', 4),
  parseFile,
  validateRequest(createProductValidation),
  ProductController.createProduct
)

router.post('/generate-description', ProductController.generateDescription)

router.get(
  '/',
  validateRequest(getProductsQueryValidation),
  ProductController.getAllProducts
)
router.get('/featured-products', ProductController.getFeaturedProducts)

// router.patch(
//   '/swap-positions',
//   auth(userRole.SUPER_ADMIN, userRole.ADMIN),
//   validateRequest(productsValidation.swapProductPositions),
//   ProductController.swapProductPositions
// )

router.get('/:id', ProductController.getSingleProduct)

router.patch(
  '/:id',
  auth(userRole.SUPER_ADMIN, userRole.ADMIN, userRole.MODERATOR),
  upload.array('files', 4),
  parseFile,
  validateRequest(updateProductValidation),
  ProductController.updateProduct
)

router.delete(
  '/:id',
  auth(userRole.SUPER_ADMIN, userRole.ADMIN),
  ProductController.deleteProduct
)

export const ProductRoutes = router
