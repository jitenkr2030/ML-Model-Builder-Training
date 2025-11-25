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
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(limiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    message: 'ML Platform API is running',
    version: '1.0.0'
  });
});

// Basic auth endpoints (mock implementation)
app.post('/api/auth/register', (req, res) => {
  res.json({ 
    message: 'User registered successfully',
    user_id: 'mock-user-id'
  });
});

app.post('/api/auth/login', (req, res) => {
  res.json({ 
    message: 'Login successful',
    token: 'mock-jwt-token',
    user: { id: 'mock-user-id', email: req.body.email }
  });
});

// Basic models endpoints
app.get('/api/models', (req, res) => {
  res.json({ 
    models: [],
    total: 0,
    page: 1,
    limit: 10
  });
});

app.post('/api/models', (req, res) => {
  res.json({ 
    message: 'Model created successfully',
    model_id: 'mock-model-id'
  });
});

// Basic datasets endpoints
app.get('/api/datasets', (req, res) => {
  res.json({ 
    datasets: [],
    total: 0,
    page: 1,
    limit: 10
  });
});

// Basic training endpoints
app.get('/api/training', (req, res) => {
  res.json({ 
    jobs: [],
    total: 0,
    page: 1,
    limit: 10
  });
});

app.post('/api/training/start', (req, res) => {
  res.json({ 
    message: 'Training job started successfully',
    job_id: 'mock-training-job-id'
  });
});

// Basic deployment endpoints
app.get('/api/deployment', (req, res) => {
  res.json({ 
    deployments: [],
    total: 0,
    page: 1,
    limit: 10
  });
});

app.post('/api/deployment/deploy', (req, res) => {
  res.json({ 
    message: 'Model deployment started successfully',
    deployment_id: 'mock-deployment-id'
  });
});

// WebSocket connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('join-training-room', (trainingId) => {
    socket.join(`training-${trainingId}`);
  });
  
  socket.on('join-deployment-room', (deploymentId) => {
    socket.join(`deployment-${deploymentId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 8000;
httpServer.listen(PORT, () => {
  console.log(`🚀 ML Platform API Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔗 WebSocket server ready for real-time updates`);
});

export default app;