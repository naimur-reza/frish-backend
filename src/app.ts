import cors from 'cors'
import express, { Application, Request, Response } from 'express'
import router from './app/routes'
import { globalErrorHandler, notFound } from './app/middlewares/errorHandler'

const app: Application = express()

//parsers
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))
app.use(
  cors({
    origin: [
      'https://frish-frontend.vercel.app',
      'https://frishbd.com',
      'https://www.frishbd.com',
      'http://localhost:3000'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
)

// application routes
app.use('/api/v1', router)

const defaultRoute = (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running!'
  })
}

app.get('/', defaultRoute)

// Global error handler
app.use(globalErrorHandler)

// Not Found handler
app.use(notFound)

export default app
