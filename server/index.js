// New Relic must be required first
require('newrelic');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

// Import utilities and middleware
const { setupCluster } = require('./utils/cluster');
const { initializeDatabase } = require('./models');
const { performanceMiddleware, getSystemMetrics } = require('./middleware/performance');
const { getCacheStats } = require('./middleware/cache');

// Import routes
const apiRoutes = require('./routes/api');

// Import data seeder
const { seedTestData } = require('./utils/dataSeeder');

const app = express();
const PORT = process.env.PORT || 3001;

// Setup cluster if enabled
const isWorker = setupCluster();

if (isWorker) {
  // Security middleware
  app.use(helmet());
  
  // CORS configuration
  app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
  }));
  
  // Compression middleware
  app.use(compression());
  
  // Rate limiting
  const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
    message: {
      error: 'Too many requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use('/api/', limiter);
  
  // Logging middleware
  app.use(morgan('combined'));
  
  // Performance monitoring middleware
  app.use(performanceMiddleware);
  
  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      pid: process.pid,
      cluster: require('./utils/cluster').getClusterInfo()
    });
  });
  
  // System metrics endpoint
  app.get('/metrics', (req, res) => {
    res.json({
      system: getSystemMetrics(),
      cache: getCacheStats(),
      timestamp: new Date().toISOString()
    });
  });
  
  // API routes
  app.use('/api', apiRoutes);
  
  // Root endpoint
  app.get('/', (req, res) => {
    res.json({
      message: 'Optimization POC API Server',
      version: '1.0.0',
      endpoints: {
        health: '/health',
        metrics: '/metrics',
        api: '/api',
        users: '/api/users',
        products: '/api/products'
      },
      documentation: 'See README.md for API documentation'
    });
  });
  
  // 404 handler
  app.use('*', (req, res) => {
    res.status(404).json({
      error: 'Endpoint not found',
      path: req.originalUrl,
      method: req.method
    });
  });
  
  // Error handling middleware
  app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  });
  
  // Initialize database and start server
  const startServer = async () => {
    try {
      console.log('🚀 Starting Optimization POC Server...');
      
      // Initialize database
      const dbConnected = await initializeDatabase();
      if (!dbConnected) {
        console.error('❌ Failed to connect to database');
        process.exit(1);
      }
      
      // Seed test data if needed
      if (process.env.SEED_DATA === 'true') {
        console.log('🌱 Seeding test data...');
        await seedTestData();
      }
      
      // Start server
      app.listen(PORT, () => {
        console.log(`✅ Server running on port ${PORT}`);
        console.log(`📊 Health check: http://localhost:${PORT}/health`);
        console.log(`📈 Metrics: http://localhost:${PORT}/metrics`);
        console.log(`🔗 API: http://localhost:${PORT}/api`);
        console.log(`👤 Process ID: ${process.pid}`);
        console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🔍 New Relic monitoring: ${process.env.NEW_RELIC_APP_NAME || 'Optimization POC'}`);
      });
      
    } catch (error) {
      console.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  };
  
  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received, shutting down gracefully...');
    process.exit(0);
  });
  
  process.on('SIGINT', () => {
    console.log('🛑 SIGINT received, shutting down gracefully...');
    process.exit(0);
  });
  
  // Start the server
  startServer();
}
