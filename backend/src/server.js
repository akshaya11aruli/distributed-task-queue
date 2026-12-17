import express from 'express';
import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/database.js';
import config from './config/env.js';
import { seedAdminUser } from './utils/seedAdmin.js';

const PORT = config.port;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    await seedAdminUser();

    console.log(`✓ MongoDB ready: ${config.mongodb.uri}`);

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`\n🚀 Shitaks API Server running on port ${PORT}`);
      console.log(`📖 Health: GET http://localhost:${PORT}/health`);
      console.log(`📚 Base URL: http://localhost:${PORT}/api\n`);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Stop the previous process and restart.`);
        process.exit(1);
      }

      console.error('❌ Server listen error:', error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error('❌ Server startup error:', error.message);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  process.exit(0);
});

startServer();
