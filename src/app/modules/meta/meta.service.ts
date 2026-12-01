import { MetaResponse, ModuleInfo, SystemStats } from './meta.interface'
import { Product } from '../products/products.model'
import { Category } from '../category/category.model'
import { Order } from '../orders/order.model'
import { Users } from '../users/user.model'
import { Blog } from '../blog/blog.model'
import { Coupon } from '../coupons/coupon.model'

// Cache for system stats to avoid repeated DB queries
let statsCache: SystemStats | null = null
let cacheTimestamp: number = 0
const CACHE_DURATION = 30000 // 30 seconds cache

const getSystemStats = async (): Promise<SystemStats> => {
  const now = Date.now()

  // Return cached data if still valid
  if (statsCache && now - cacheTimestamp < CACHE_DURATION) {
    return statsCache
  }

  // Use Promise.all for parallel queries to minimize response time
  const [
    totalProducts,
    totalCategories,
    totalOrders,
    totalUsers,
    totalBlogs,
    totalCoupons,
    activeCoupons
  ] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    Order.countDocuments(),
    Users.countDocuments(),
    Blog.countDocuments(),
    Coupon.countDocuments(),
    Coupon.countDocuments({ isActive: true })
  ])

  statsCache = {
    totalProducts,
    totalCategories,
    totalOrders,
    totalUsers,
    totalBlogs,
    totalCoupons,
    activeCoupons
  }

  cacheTimestamp = now
  return statsCache!
}

const getApiModules = (): ModuleInfo[] => {
  return [
    {
      name: 'Authentication',
      path: '/auth',
      totalEndpoints: 2,
      endpoints: [
        {
          method: 'POST',
          path: '/auth/login',
          description: 'User login',
          requiresAuth: false
        },
        {
          method: 'POST',
          path: '/auth/change-password',
          description: 'Change user password',
          requiresAuth: true
        }
      ]
    },
    {
      name: 'Products',
      path: '/products',
      totalEndpoints: 6,
      endpoints: [
        {
          method: 'POST',
          path: '/products',
          description: 'Create new product',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'],
          hasFileUpload: true
        },
        {
          method: 'GET',
          path: '/products',
          description: 'Get all products',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/products/featured-products',
          description: 'Get featured products',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/products/:id',
          description: 'Get single product',
          requiresAuth: false
        },
        {
          method: 'PATCH',
          path: '/products/:id',
          description: 'Update product',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'],
          hasFileUpload: true
        },
        {
          method: 'DELETE',
          path: '/products/:id',
          description: 'Delete product',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN']
        }
      ]
    },
    {
      name: 'Categories',
      path: '/categories',
      totalEndpoints: 6,
      endpoints: [
        {
          method: 'POST',
          path: '/categories',
          description: 'Create new category',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'],
          hasFileUpload: true
        },
        {
          method: 'GET',
          path: '/categories',
          description: 'Get all categories',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/categories/brands',
          description: 'Get all brands',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/categories/:id',
          description: 'Get single category',
          requiresAuth: false
        },
        {
          method: 'PATCH',
          path: '/categories/reorder',
          description: 'Reorder categories',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN']
        },
        {
          method: 'PATCH',
          path: '/categories/:id',
          description: 'Update category',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN', 'MODERATOR']
        },
        {
          method: 'DELETE',
          path: '/categories/:id',
          description: 'Delete category',
          requiresAuth: false
        }
      ]
    },
    {
      name: 'Orders',
      path: '/orders',
      totalEndpoints: 5,
      endpoints: [
        {
          method: 'POST',
          path: '/orders',
          description: 'Create new order',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/orders',
          description: 'Get all orders',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/orders/:id',
          description: 'Get single order',
          requiresAuth: false
        },
        {
          method: 'PATCH',
          path: '/orders/status/:id',
          description: 'Update order status',
          requiresAuth: false
        },
        {
          method: 'POST',
          path: '/orders/validate-coupon',
          description: 'Validate coupon for order',
          requiresAuth: false
        },
        {
          method: 'DELETE',
          path: '/orders/:id',
          description: 'Delete order',
          requiresAuth: false
        }
      ]
    },
    {
      name: 'Users',
      path: '/users',
      totalEndpoints: 5,
      endpoints: [
        {
          method: 'POST',
          path: '/users',
          description: 'Create new user',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN']
        },
        {
          method: 'GET',
          path: '/users',
          description: 'Get all users',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/users/:id',
          description: 'Get user by ID',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN', 'MODERATOR']
        },
        {
          method: 'PATCH',
          path: '/users/:id',
          description: 'Update user',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN']
        },
        {
          method: 'DELETE',
          path: '/users/:id',
          description: 'Delete user',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN']
        }
      ]
    },
    {
      name: 'Blogs',
      path: '/blogs',
      totalEndpoints: 5,
      endpoints: [
        {
          method: 'POST',
          path: '/blogs',
          description: 'Create new blog',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'],
          hasFileUpload: true
        },
        {
          method: 'GET',
          path: '/blogs',
          description: 'Get all blogs',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/blogs/:id',
          description: 'Get single blog',
          requiresAuth: false
        },
        {
          method: 'PATCH',
          path: '/blogs/:id',
          description: 'Update blog',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'],
          hasFileUpload: true
        },
        {
          method: 'DELETE',
          path: '/blogs/:id',
          description: 'Delete blog',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN']
        }
      ]
    },
    {
      name: 'Settings',
      path: '/settings',
      totalEndpoints: 4,
      endpoints: [
        {
          method: 'GET',
          path: '/settings',
          description: 'Get system settings',
          requiresAuth: false
        },
        {
          method: 'PATCH',
          path: '/settings',
          description: 'Update settings',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN']
        },
        {
          method: 'POST',
          path: '/settings/nav-logo',
          description: 'Upload navigation logo',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN'],
          hasFileUpload: true
        },
        {
          method: 'POST',
          path: '/settings/footer-logo',
          description: 'Upload footer logo',
          requiresAuth: true,
          roles: ['SUPER_ADMIN', 'ADMIN'],
          hasFileUpload: true
        }
      ]
    },
    {
      name: 'Coupons',
      path: '/coupons',
      totalEndpoints: 8,
      endpoints: [
        {
          method: 'POST',
          path: '/coupons',
          description: 'Create new coupon',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/coupons',
          description: 'Get all coupons',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/coupons/stats',
          description: 'Get coupon statistics',
          requiresAuth: false
        },
        {
          method: 'POST',
          path: '/coupons/validate',
          description: 'Validate coupon code',
          requiresAuth: false
        },
        {
          method: 'GET',
          path: '/coupons/:id',
          description: 'Get single coupon',
          requiresAuth: false
        },
        {
          method: 'PUT',
          path: '/coupons/:id',
          description: 'Update coupon',
          requiresAuth: false
        },
        {
          method: 'PATCH',
          path: '/coupons/:id/toggle-status',
          description: 'Toggle coupon status',
          requiresAuth: false
        },
        {
          method: 'DELETE',
          path: '/coupons/:id',
          description: 'Delete coupon',
          requiresAuth: false
        }
      ]
    }
  ]
}

const getMetaData = async (): Promise<MetaResponse> => {
  const startTime = process.hrtime()

  // Get system stats in parallel
  const stats = await getSystemStats()
  const modules = getApiModules()

  // Calculate response time
  const [seconds, nanoseconds] = process.hrtime(startTime)
  const responseTime = seconds * 1000 + nanoseconds / 1000000

  const totalEndpoints = modules.reduce(
    (sum, module) => sum + module.totalEndpoints,
    0
  )

  return {
    api: {
      version: '1.0.0',
      baseUrl: '/api/v1',
      totalModules: modules.length,
      totalEndpoints,
      modules
    },
    system: {
      name: 'Fish Site Backend API',
      version: '1.0.0',
      description:
        'Comprehensive fish marketplace backend with product management, orders, coupons, and more',
      environment: process.env.NODE_ENV || 'development',
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString()
    },
    stats,
    performance: {
      responseTime: Math.round(responseTime * 100) / 100,
      memoryUsage: process.memoryUsage()
    }
  }
}

export const metaService = {
  getMetaData,
  getSystemStats,
  getApiModules
}
