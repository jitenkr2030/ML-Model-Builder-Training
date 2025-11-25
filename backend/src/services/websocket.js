import winston from 'winston';
import jwt from 'jsonwebtoken';

export class WebSocketService {
  constructor(io) {
    this.io = io;
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: { service: 'websocket-service' },
      transports: [
        new winston.transports.File({ filename: 'logs/websocket-error.log', level: 'error' }),
        new winston.transports.File({ filename: 'logs/websocket-combined.log' }),
        new winston.transports.Console({
          format: winston.format.simple()
        })
      ]
    });

    this.connectedUsers = new Map();
    this.userSockets = new Map();
    this.trainingJobs = new Map();
    this.deployments = new Map();
    
    this._setupMiddleware();
    this._setupEventHandlers();
  }

  _setupMiddleware() {
    // Authentication middleware
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        
        if (!token) {
          return next(new Error('Authentication error: No token provided'));
        }

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
        socket.userId = decoded.userId;
        socket.userRole = decoded.role;
        
        this.logger.info(`User ${decoded.userId} connected via WebSocket`);
        next();
      } catch (error) {
        this.logger.error('WebSocket authentication failed:', error);
        next(new Error('Authentication error: Invalid token'));
      }
    });
  }

  _setupEventHandlers() {
    this.io.on('connection', (socket) => {
      this._handleConnection(socket);
      
      // Training-related events
      socket.on('training:start', (data) => this._handleStartTraining(socket, data));
      socket.on('training:stop', (data) => this._handleStopTraining(socket, data));
      socket.on('training:pause', (data) => this._handlePauseTraining(socket, data));
      socket.on('training:resume', (data) => this._handleResumeTraining(socket, data));
      
      // Model-related events
      socket.on('model:load', (data) => this._handleLoadModel(socket, data));
      socket.on('model:unload', (data) => this._handleUnloadModel(socket, data));
      socket.on('model:deploy', (data) => this._handleDeployModel(socket, data));
      
      // Real-time prediction events
      socket.on('prediction:single', (data) => this._handleSinglePrediction(socket, data));
      socket.on('prediction:batch', (data) => this._handleBatchPrediction(socket, data));
      
      // Monitoring events
      socket.on('monitoring:subscribe', (data) => this._handleSubscribeMonitoring(socket, data));
      socket.on('monitoring:unsubscribe', (data) => this._handleUnsubscribeMonitoring(socket, data));
      
      // Collaboration events
      socket.on('collaboration:join-project', (data) => this._handleJoinProject(socket, data));
      socket.on('collaboration:leave-project', (data) => this._handleLeaveProject(socket, data));
      socket.on('collaboration:share-insight', (data) => this._handleShareInsight(socket, data));
      
      // Disconnect event
      socket.on('disconnect', () => this._handleDisconnection(socket));
    });
  }

  _handleConnection(socket) {
    const userId = socket.userId;
    
    // Store user connection
    this.connectedUsers.set(userId, {
      socket,
      lastSeen: Date.now(),
      projects: new Set(),
      subscriptions: new Set()
    });

    this.userSockets.set(userId, socket);
    
    // Send initial connection acknowledgment
    socket.emit('connection:established', {
      userId,
      timestamp: new Date().toISOString(),
      features: {
        realTimeTraining: true,
        collaborativeEditing: true,
        livePredictions: true,
        pushNotifications: true
      }
    });
    
    // Notify other users about join (for collaboration)
    socket.broadcast.emit('user:joined', {
      userId,
      timestamp: new Date().toISOString()
    });
  }

  async _handleStartTraining(socket, data) {
    try {
      const { modelId, trainingConfig } = data;
      const userId = socket.userId;
      
      // Validate user permissions
      if (!this._checkPermission(socket, 'train')) {
        socket.emit('training:error', {
          modelId,
          error: 'Permission denied: Insufficient training rights'
        });
        return;
      }

      const jobId = `job_${Date.now()}_${modelId}`;
      
      // Store training job info
      this.trainingJobs.set(jobId, {
        modelId,
        userId,
        status: 'started',
        startTime: Date.now(),
        config: trainingConfig,
        progress: 0,
        currentEpoch: 0,
        totalEpochs: trainingConfig.epochs
      });

      // Add to user's active training jobs
      const user = this.connectedUsers.get(userId);
      if (user) {
        user.activeTrainingJobs = user.activeTrainingJobs || new Set();
        user.activeTrainingJobs.add(jobId);
      }

      // Notify user
      socket.emit('training:started', {
        jobId,
        modelId,
        status: 'started',
        estimatedDuration: this._estimateTrainingTime(trainingConfig)
      });

      // Start simulated training progress
      this._simulateTrainingProgress(jobId, trainingConfig);

      this.logger.info(`Training started: ${jobId} for user ${userId}`);
      
    } catch (error) {
      this.logger.error('Failed to start training:', error);
      socket.emit('training:error', {
        error: error.message,
        modelId: data.modelId
      });
    }
  }

  async _handleStopTraining(socket, data) {
    try {
      const { jobId } = data;
      const userId = socket.userId;
      
      const job = this.trainingJobs.get(jobId);
      if (!job) {
        socket.emit('training:error', {
          jobId,
          error: 'Training job not found'
        });
        return;
      }

      // Verify ownership
      if (job.userId !== userId && !this._checkPermission(socket, 'admin')) {
        socket.emit('training:error', {
          jobId,
          error: 'Permission denied: Cannot stop another user\'s training'
        });
        return;
      }

      job.status = 'stopped';
      job.endTime = Date.now();
      job.duration = job.endTime - job.startTime;

      // Notify user
      socket.emit('training:stopped', {
        jobId,
        modelId: job.modelId,
        status: 'stopped',
        duration: job.duration
      });

      this.logger.info(`Training stopped: ${jobId} by user ${userId}`);
      
    } catch (error) {
      this.logger.error('Failed to stop training:', error);
      socket.emit('training:error', {
        jobId: data.jobId,
        error: error.message
      });
    }
  }

  async _handlePauseTraining(socket, data) {
    try {
      const { jobId } = data;
      const job = this.trainingJobs.get(jobId);
      
      if (job && job.status === 'running') {
        job.status = 'paused';
        job.pausedAt = Date.now();
        
        socket.emit('training:paused', {
          jobId,
          pausedAt: job.pausedAt,
          progress: job.progress
        });
        
        this.logger.info(`Training paused: ${jobId}`);
      }
      
    } catch (error) {
      this.logger.error('Failed to pause training:', error);
      socket.emit('training:error', {
        jobId: data.jobId,
        error: error.message
      });
    }
  }

  async _handleResumeTraining(socket, data) {
    try {
      const { jobId } = data;
      const job = this.trainingJobs.get(jobId);
      
      if (job && job.status === 'paused') {
        job.status = 'running';
        const pauseDuration = Date.now() - job.pausedAt;
        job.startTime += pauseDuration; // Adjust start time
        
        socket.emit('training:resumed', {
          jobId,
          resumedAt: Date.now(),
          progress: job.progress
        });
        
        // Continue training simulation
        this._simulateTrainingProgress(jobId, job.config, job.currentEpoch);
        
        this.logger.info(`Training resumed: ${jobId}`);
      }
      
    } catch (error) {
      this.logger.error('Failed to resume training:', error);
      socket.emit('training:error', {
        jobId: data.jobId,
        error: error.message
      });
    }
  }

  _simulateTrainingProgress(jobId, trainingConfig, startEpoch = 0) {
    const job = this.trainingJobs.get(jobId);
    if (!job || job.status === 'stopped') return;

    const totalEpochs = trainingConfig.epochs;
    const epochDuration = 2000; // 2 seconds per epoch for simulation
    
    const progressEpoch = () => {
      if (!this.trainingJobs.has(jobId)) return;
      
      const currentJob = this.trainingJobs.get(jobId);
      if (!currentJob || currentJob.status === 'stopped') return;
      
      if (currentJob.currentEpoch >= totalEpochs) {
        // Training completed
        currentJob.status = 'completed';
        currentJob.endTime = Date.now();
        currentJob.progress = 100;
        
        const userSocket = this.userSockets.get(currentJob.userId);
        if (userSocket) {
          userSocket.emit('training:completed', {
            jobId,
            modelId: currentJob.modelId,
            status: 'completed',
            finalMetrics: {
              loss: Math.random() * 0.5 + 0.1,
              accuracy: Math.random() * 0.3 + 0.7,
              val_loss: Math.random() * 0.6 + 0.2,
              val_accuracy: Math.random() * 0.25 + 0.65
            },
            duration: currentJob.endTime - currentJob.startTime
          });
        }
        
        this.logger.info(`Training completed: ${jobId}`);
        return;
      }

      // Update job progress
      currentJob.currentEpoch++;
      currentJob.progress = (currentJob.currentEpoch / totalEpochs) * 100;
      
      // Generate random metrics for simulation
      const metrics = {
        epoch: currentJob.currentEpoch,
        loss: Math.max(0.1, (1 - currentJob.progress / 100) * Math.random() + 0.1),
        accuracy: Math.min(0.95, currentJob.progress / 100 + Math.random() * 0.2),
        val_loss: Math.max(0.15, (1 - currentJob.progress / 100) * Math.random() + 0.15),
        val_accuracy: Math.min(0.9, currentJob.progress / 100 + Math.random() * 0.15)
      };

      // Send progress update
      const userSocket = this.userSockets.get(currentJob.userId);
      if (userSocket) {
        userSocket.emit('training:progress', {
          jobId,
          modelId: currentJob.modelId,
          progress: currentJob.progress,
          currentEpoch: currentJob.currentEpoch,
          totalEpochs,
          metrics,
          estimatedTimeRemaining: (totalEpochs - currentJob.currentEpoch) * (epochDuration / 1000)
        });
      }
      
      // Continue to next epoch
      if (currentJob.status === 'running') {
        setTimeout(progressEpoch, epochDuration);
      }
    };

    // Start simulation
    setTimeout(progressEpoch, epochDuration);
  }

  async _handleDeployModel(socket, data) {
    try {
      const { modelId, deploymentConfig } = data;
      const userId = socket.userId;
      
      const deploymentId = `deploy_${Date.now()}_${modelId}`;
      
      // Store deployment info
      this.deployments.set(deploymentId, {
        modelId,
        userId,
        status: 'deploying',
        startTime: Date.now(),
        config: deploymentConfig
      });

      socket.emit('deployment:started', {
        deploymentId,
        modelId,
        estimatedTime: 30000 // 30 seconds
      });

      // Simulate deployment process
      setTimeout(() => {
        const deployment = this.deployments.get(deploymentId);
        if (deployment) {
          deployment.status = 'deployed';
          deployment.endTime = Date.now();
          deployment.endpoint = `https://api.ml-platform.com/v1/models/${modelId}/predict`;
          deployment.version = deploymentConfig.version || '1.0.0';
          
          socket.emit('deployment:completed', {
            deploymentId,
            modelId,
            status: 'deployed',
            endpoint: deployment.endpoint,
            version: deployment.version
          });
          
          this.logger.info(`Model deployed: ${deploymentId} for user ${userId}`);
        }
      }, 5000);

    } catch (error) {
      this.logger.error('Failed to deploy model:', error);
      socket.emit('deployment:error', {
        error: error.message,
        modelId: data.modelId
      });
    }
  }

  async _handleSinglePrediction(socket, data) {
    try {
      const { modelId, input } = data;
      const userId = socket.userId;
      
      // Simulate prediction
      setTimeout(() => {
        const prediction = {
          modelId,
          input,
          output: {
            prediction: Math.random() > 0.5 ? 'positive' : 'negative',
            confidence: Math.random() * 0.4 + 0.6,
            timestamp: new Date().toISOString()
          },
          processingTime: Math.random() * 100 + 10
        };
        
        socket.emit('prediction:result', {
          prediction,
          requestId: data.requestId
        });
      }, Math.random() * 200 + 50);

    } catch (error) {
      this.logger.error('Prediction failed:', error);
      socket.emit('prediction:error', {
        error: error.message,
        requestId: data.requestId
      });
    }
  }

  async _handleBatchPrediction(socket, data) {
    try {
      const { modelId, inputs } = data;
      
      // Process batch predictions
      const results = [];
      for (let i = 0; i < inputs.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 10));
        
        results.push({
          input: inputs[i],
          output: {
            prediction: Math.random() > 0.5 ? 'positive' : 'negative',
            confidence: Math.random() * 0.4 + 0.6
          }
        });
      }
      
      socket.emit('prediction:batchResult', {
        modelId,
        results,
        totalProcessingTime: Math.random() * 500 + 100
      });

    } catch (error) {
      this.logger.error('Batch prediction failed:', error);
      socket.emit('prediction:error', {
        error: error.message,
        requestId: data.requestId
      });
    }
  }

  _handleSubscribeMonitoring(socket, data) {
    try {
      const { modelId } = data;
      const userId = socket.userId;
      
      // Add to monitoring subscriptions
      socket.join(`monitoring:${modelId}`);
      
      const user = this.connectedUsers.get(userId);
      if (user) {
        user.subscriptions.add(`monitoring:${modelId}`);
      }
      
      socket.emit('monitoring:subscribed', {
        modelId,
        message: 'Subscribed to model monitoring updates'
      });
      
      this.logger.info(`User ${userId} subscribed to monitoring for model ${modelId}`);
      
    } catch (error) {
      this.logger.error('Failed to subscribe to monitoring:', error);
    }
  }

  _handleUnsubscribeMonitoring(socket, data) {
    try {
      const { modelId } = data;
      const userId = socket.userId;
      
      socket.leave(`monitoring:${modelId}`);
      
      const user = this.connectedUsers.get(userId);
      if (user) {
        user.subscriptions.delete(`monitoring:${modelId}`);
      }
      
      socket.emit('monitoring:unsubscribed', {
        modelId,
        message: 'Unsubscribed from model monitoring updates'
      });
      
      this.logger.info(`User ${userId} unsubscribed from monitoring for model ${modelId}`);
      
    } catch (error) {
      this.logger.error('Failed to unsubscribe from monitoring:', error);
    }
  }

  _handleJoinProject(socket, data) {
    try {
      const { projectId } = data;
      const userId = socket.userId;
      
      socket.join(`project:${projectId}`);
      
      // Notify other project members
      socket.to(`project:${projectId}`).emit('project:memberJoined', {
        userId,
        projectId,
        timestamp: new Date().toISOString()
      });
      
      this.logger.info(`User ${userId} joined project ${projectId}`);
      
    } catch (error) {
      this.logger.error('Failed to join project:', error);
    }
  }

  _handleLeaveProject(socket, data) {
    try {
      const { projectId } = data;
      const userId = socket.userId;
      
      socket.leave(`project:${projectId}`);
      
      socket.emit('project:left', {
        projectId,
        message: 'Left project successfully'
      });
      
      this.logger.info(`User ${userId} left project ${projectId}`);
      
    } catch (error) {
      this.logger.error('Failed to leave project:', error);
    }
  }

  _handleShareInsight(socket, data) {
    try {
      const { projectId, insight, type } = data;
      const userId = socket.userId;
      
      // Broadcast insight to project members
      socket.to(`project:${projectId}`).emit('project:insightShared', {
        userId,
        projectId,
        insight,
        type,
        timestamp: new Date().toISOString()
      });
      
      this.logger.info(`Insight shared by user ${userId} in project ${projectId}`);
      
    } catch (error) {
      this.logger.error('Failed to share insight:', error);
    }
  }

  _handleDisconnection(socket) {
    try {
      const userId = socket.userId;
      
      if (this.connectedUsers.has(userId)) {
        this.connectedUsers.get(userId).lastSeen = Date.now();
      }
      
      this.userSockets.delete(userId);
      
      // Notify other users about disconnect
      socket.broadcast.emit('user:left', {
        userId,
        timestamp: new Date().toISOString()
      });
      
      this.logger.info(`User ${userId} disconnected`);
      
    } catch (error) {
      this.logger.error('Error handling disconnection:', error);
    }
  }

  // Utility Methods
  _checkPermission(socket, action) {
    const role = socket.userRole;
    
    const permissions = {
      admin: ['train', 'deploy', 'delete', 'admin'],
      developer: ['train', 'deploy', 'read', 'write'],
      viewer: ['read']
    };
    
    return permissions[role]?.includes(action) || false;
  }

  _estimateTrainingTime(config) {
    const baseTime = config.epochs * config.batchSize * 50; // Base estimation
    return Math.min(baseTime * 1000, 3600000); // Max 1 hour
  }

  // Public Methods for Broadcasting
  broadcastTrainingUpdate(jobId, update) {
    const job = this.trainingJobs.get(jobId);
    if (job) {
      const userSocket = this.userSockets.get(job.userId);
      if (userSocket) {
        userSocket.emit('training:update', { jobId, ...update });
      }
    }
  }

  broadcastModelUpdate(modelId, update) {
    this.io.to(`model:${modelId}`).emit('model:update', { modelId, ...update });
  }

  broadcastMonitoringAlert(modelId, alert) {
    this.io.to(`monitoring:${modelId}`).emit('monitoring:alert', { modelId, ...alert });
  }

  async disconnect() {
    try {
      // Close all connections
      this.connectedUsers.clear();
      this.userSockets.clear();
      this.trainingJobs.clear();
      this.deployments.clear();
      
      this.logger.info('WebSocket service disconnected');
    } catch (error) {
      this.logger.error('WebSocket service disconnect error:', error);
    }
  }
}