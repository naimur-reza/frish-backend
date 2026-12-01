import { Router } from 'express'
import { MetaController } from './meta.controller'

const router = Router()

// Main meta endpoint - provides comprehensive API information
router.get('/', MetaController.getMetaData)

// Individual endpoints for specific data
router.get('/stats', MetaController.getSystemStats)
router.get('/modules', MetaController.getApiModules)

export const MetaRoutes = router
