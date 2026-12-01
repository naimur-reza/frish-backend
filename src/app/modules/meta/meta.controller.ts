import { Request, Response } from 'express'
import { metaService } from './meta.service'
import catchAsync from '../../utils/catchAsync'
import sendResponse from '../../utils/sendResponse'

const getMetaData = catchAsync(async (req: Request, res: Response) => {
  const metaData = await metaService.getMetaData()

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'API metadata retrieved successfully',
    data: metaData
  })
})

const getSystemStats = catchAsync(async (req: Request, res: Response) => {
  const stats = await metaService.getSystemStats()

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'System statistics retrieved successfully',
    data: stats
  })
})

const getApiModules = catchAsync(async (req: Request, res: Response) => {
  const modules = metaService.getApiModules()

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'API modules retrieved successfully',
    data: modules
  })
})

export const MetaController = {
  getMetaData,
  getSystemStats,
  getApiModules
}
