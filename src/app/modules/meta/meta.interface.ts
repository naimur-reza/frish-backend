export interface ApiEndpoint {
  method: string
  path: string
  description: string
  requiresAuth: boolean
  roles?: string[]
  hasFileUpload?: boolean
}

export interface ModuleInfo {
  name: string
  path: string
  endpoints: ApiEndpoint[]
  totalEndpoints: number
}

export interface SystemStats {
  totalProducts: number
  totalCategories: number
  totalOrders: number
  totalUsers: number
  totalBlogs: number
  totalCoupons: number
  activeCoupons: number
}

export interface MetaResponse {
  api: {
    version: string
    baseUrl: string
    totalModules: number
    totalEndpoints: number
    modules: ModuleInfo[]
  }
  system: {
    name: string
    version: string
    description: string
    environment: string
    uptime: number
    timestamp: string
  }
  stats: SystemStats
  performance: {
    responseTime: number
    memoryUsage: NodeJS.MemoryUsage
  }
}
