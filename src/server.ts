import mongoose from 'mongoose'

import app from './app'
// import config from './app/config'

import config from './app/config'
import { Users } from './app/modules/users/user.model'
import hashPassword from './app/utils/hashPassword'
import { userRole } from './app/constant/userRole'

// import seedSuperAdmin from './app/DB';

// Global variable to track connection status
let isConnected = false

async function createSuperAdmin() {
  // const username = config.super_admin_email
  // const password = config.super_admin_password
  const username = process.env.SUPER_ADMIN_USERNAME
  const password = process.env.SUPER_ADMIN_PASSWORD
  const hashedPassword = hashPassword(password!)
  if (!username || !password) {
    console.warn(
      'Super admin credentials are not set in environment variables.'
    )
    return
  }
  const exists = await Users.findOne({ username })
  if (!exists) {
    await Users.create({
      username,
      password: hashedPassword,
      role: userRole.SUPER_ADMIN,
      status: 'active',
      email: 'frish@gmail.com'
    })
    console.log('Super admin created.')
  } else {
    console.log('Super admin already exists.')
  }
}

// Function to ensure database connection
async function ensureConnection() {
  if (isConnected) {
    return
  }

  try {
    if (mongoose.connection.readyState === 1) {
      isConnected = true
      return
    }

    // Add connection event listeners
    mongoose.connection.on('connected', () => {
      console.log('MongoDB connected successfully')
      isConnected = true
    })

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err)
      isConnected = false
    })

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected')
      isConnected = false
    })

    await mongoose.connect(config.database_url_live!, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: true // Changed to true for serverless compatibility
    })

    console.log('Database connection initiated!')
  } catch (error) {
    console.error('Database connection error:', error)
    isConnected = false
    throw error
  }
}

async function main() {
  try {
    // Connect to MongoDB in all environments with proper options
    await ensureConnection()

    // Only create super admin in development or when explicitly needed
    if (process.env.NODE_ENV !== 'production') {
      await createSuperAdmin()
    }

    const port = process.env.PORT || 5000

    // For Vercel, we don't need to call app.listen() as it's serverless
    if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
      app.listen(port, () => {
        console.log(`app is listening on port http://localhost:${port}`)
      })
    }
  } catch (err) {
    console.log(err)
  }
}

// Run main() in all environments to ensure database connection
main()

// Export the ensureConnection function for use in other parts of the app
export { ensureConnection }

export default app
