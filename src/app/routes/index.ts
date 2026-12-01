import { Router } from 'express'
import { AuthRoutes } from '../modules/auth/auth.route'
import { BlogRoutes } from '../modules/blog/blog.route'
import settingsRoutes from '../modules/settings/settings.route'
import { ProductRoutes } from '../modules/products/products.route'
import { CategoryRoutes } from '../modules/category/category.route'
import { ensureDbConnection } from '../middlewares/dbConnection'
import { OrderRoutes } from '../modules/orders/order.route'
import { CouponRoutes } from '../modules/coupons/coupon.route'
import { MetaRoutes } from '../modules/meta/meta.route'

const router = Router()

// Apply database connection middleware to all routes
router.use(ensureDbConnection)

const moduleRoutes = [
  {
    path: '/meta',
    route: MetaRoutes
  },
  {
    path: '/auth',
    route: AuthRoutes
  },
  {
    path: '/blogs',
    route: BlogRoutes
  },
  {
    path: '/products',
    route: ProductRoutes
  },
  {
    path: '/orders',
    route: OrderRoutes
  },
  {
    path: '/settings',
    route: settingsRoutes
  },
  {
    path: '/categories',
    route: CategoryRoutes
  },
  {
    path: '/coupons',
    route: CouponRoutes
  }
]

moduleRoutes.forEach((route) => router.use(route.path, route.route))

export default router
