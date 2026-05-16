import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const config = {
  // Server
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3002', 10),

  // Database
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/hiring_drive_db',

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-me',
  },

  // Services
  services: {
    mandateServiceUrl: process.env.MANDATE_SERVICE_URL || 'http://localhost:3001',
    serviceAuthToken: process.env.SERVICE_AUTH_TOKEN || 'internal-service-auth-token',
  },

  // CORS
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
} as const;

export default config;