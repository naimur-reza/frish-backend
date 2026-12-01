import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import config from '../config';

export const ensureDbConnection = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Check if connection is ready
    if (mongoose.connection.readyState !== 1) {
      // If not connected, try to connect
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(config.database_url_live!);
      }
      
      // Wait for connection to be ready
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Database connection timeout'));
        }, 10000);

        const checkConnection = () => {
          if (mongoose.connection.readyState === 1) {
            clearTimeout(timeout);
            resolve(true);
          } else {
            setTimeout(checkConnection, 100);
          }
        };
        
        checkConnection();
      });
    }
    
    next();
  } catch (error) {
    console.error('Database connection middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Database connection failed'
    });
  }
};
