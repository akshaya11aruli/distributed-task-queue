import 'dotenv/config';

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:5000',
  
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/shitaks',
  },
  
  jwt: {
    secret: process.env.JWT_SECRET || 'your_secret_key',
    expire: process.env.JWT_EXPIRE || '7d',
  },

  admin: {
    name: process.env.ADMIN_NAME || 'Admin User',
    email: process.env.ADMIN_EMAIL || 'admin@shitaks.com',
    phone: process.env.ADMIN_PHONE || '9999999999',
    password: process.env.ADMIN_PASSWORD || 'Admin123!',
  },
  
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  
  queue: {
    name: process.env.QUEUE_NAME || 'shitaks_tasks',
    maxWorkers: parseInt(process.env.MAX_WORKERS || '5'),
    maxAttempts: parseInt(process.env.MAX_ATTEMPTS || '3'),
  },
  
  email: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM || 'noreply@shitaks.com',
  },
};

export default config;
