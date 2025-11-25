import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import rateLimit from 'express-rate-limit';

// Load environment variables
dotenv.config();

// Import middleware and routes
import { errorHandler } from './middleware/errorHandler.js';
import { requestLoggerMiddleware } from './middleware/logger.js';
import { authMiddleware } from './middleware/auth.js';
import { validateRequest } from './middleware/validation.js';

// Import route modules
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import datasetRoutes from './routes/datasets.js';
import modelRoutes from './routes/models.js';
import trainingRoutes from './routes/training.js';
import deploymentRoutes from './routes/deployment.js';
import marketplaceRoutes from './routes/marketplace.js';
import monitoringRoutes from './routes/monitoring.js';
import teamRoutes from './routes/team.js';

// Import services
import { WebSocketService } from './services/websocket.js';
import { DatabaseService } from './services/database.js';
import { CacheService } from './services/cache.js';
import { JobQueueService } from './services/queue.js';
import { MLService } from './services/ml.js';

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true
  }
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Basic middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Apply rate limiting
app.use(limiter);

// Request logging
app.use(requestLoggerMiddleware);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/datasets', datasetRoutes);
app.use('/api/models', modelRoutes);
app.use('/api/training', trainingRoutes);
app.use('/api/deployment', deploymentRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/team', teamRoutes);

// Protected routes (require authentication)
app.use('/api/protected', authMiddleware);

// Serve static files for model outputs
app.use('/models', express.static('storage/models'));
app.use('/datasets', express.static('storage/datasets'));

// Error handling middleware (must be last)
app.use(errorHandler);

// Initialize services
let services = {};

// Initialize all services
async function initializeServices() {
  try {
    console.log('🔧 Initializing services...');
    
    // Initialize database
    services.database = new DatabaseService();
    await services.database.connect();
    
    // Initialize cache
    services.cache = new CacheService();
    await services.cache.connect();
    
    // Initialize job queue
    services.queue = new JobQueueService();
    await services.queue.connect();
    
    // Initialize ML service
    services.ml = new MLService();
    
    // Initialize WebSocket service
    services.websocket = new WebSocketService(io);
    
    console.log('✅ All services initialized successfully');
  } catch (error) {
    console.error('❌ Service initialization failed:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  
  try {
    // Close all connections
    if (services.database) await services.database.disconnect();
    if (services.cache) await services.cache.disconnect();
    if (services.queue) await services.queue.disconnect();
    if (services.websocket) await services.websocket.disconnect();
    
    httpServer.close(() => {
      console.log('✅ Server closed');
      process.exit(0);
    });
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

// Start server
const PORT = process.env.PORT || 8000;

async function startServer() {
  try {
    await initializeServices();
    
    httpServer.listen(PORT, () => {
      console.log(`🚀 ML Platform Backend running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      console.log(`💾 Database: ${process.env.DB_HOST || 'localhost'}`);
      console.log(`🔗 WebSocket: Ready for real-time updates`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();