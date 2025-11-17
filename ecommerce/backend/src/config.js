import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce_rbac',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_me'
};
