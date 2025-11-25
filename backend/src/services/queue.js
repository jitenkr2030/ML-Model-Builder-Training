import Queue from 'bull';
import Redis from 'ioredis';
import winston from 'winston';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs/promises';

export class JobQueueService {
  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      db: process.env.REDIS_DB || 1 // Different DB than cache
    });

    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: { service: 'queue-service' },
      transports: [
        new winston.transports.File({ filename: 'logs/queue-error.log', level: 'error' }),
        new winston.transports.File({ filename: 'logs/queue-combined.log' }),
        new winston.transports.Console({
          format: winston.format.simple()
        })
      ]
    });

    // Initialize queues
    this.trainingQueue = new Queue('ml-training', { redis: this.redis.options });
    this.preprocessingQueue = new Queue('data-preprocessing', { redis: this.redis.options });
    this.inferenceQueue = new Queue('model-inference', { redis: this.redis.options });
    this.deploymentQueue = new Queue('model-deployment', { redis: this.redis.options });
    this.monitoringQueue = new Queue('model-monitoring', { redis: this.redis.options });
    this.preprocessingQueue = new Queue('data-preprocessing', { redis: this.redis.options });

    this._setupQueueProcessors();
    this._setupQueueEvents();
  }

  async connect() {
    try {
      // Test Redis connection
      await this.redis.ping();
      
      // Set up queue processors
      this.logger.info('Queue service connected successfully');
    } catch (error) {
      this.logger.error('Queue service connection failed:', error);
      throw error;
    }
  }

  _setupQueueProcessors() {
    // Training Queue Processor
    this.trainingQueue.process('train-model', 3, async (job) => {
      return await this._processTrainingJob(job);
    });

    this.trainingQueue.process('validate-model', 2, async (job) => {
      return await this._processValidationJob(job);
    });

    // Preprocessing Queue Processor
    this.preprocessingQueue.process('clean-dataset', 2, async (job) => {
      return await this._processDataCleaningJob(job);
    });

    this.preprocessingQueue.process('feature-engineering', 2, async (job) => {
      return await this._processFeatureEngineeringJob(job);
    });

    // Inference Queue Processor
    this.inferenceQueue.process('batch-inference', 5, async (job) => {
      return await this._processBatchInferenceJob(job);
    });

    // Deployment Queue Processor
    this.deploymentQueue.process('deploy-model', 1, async (job) => {
      return await this._processDeploymentJob(job);
    });

    this.deploymentQueue.process('scale-deployment', 2, async (job) => {
      return await this._processScalingJob(job);
    });

    // Monitoring Queue Processor
    this.monitoringQueue.process('performance-check', 1, async (job) => {
      return await this._processMonitoringJob(job);
    });

    this.monitoringQueue.process('drift-detection', 1, async (job) => {
      return await this._processDriftDetectionJob(job);
    });

    // General Queue Processor
    this.preprocessingQueue.process('email-notification', 5, async (job) => {
      return await this._processNotificationJob(job);
    });
  }

  _setupQueueEvents() {
    const queues = [
      this.trainingQueue,
      this.preprocessingQueue,
      this.inferenceQueue,
      this.deploymentQueue,
      this.monitoringQueue
    ];

    queues.forEach(queue => {
      queue.on('completed', (job, result) => {
        this.logger.info(`Job ${job.id} completed in queue ${queue.name}`);
      });

      queue.on('failed', (job, err) => {
        this.logger.error(`Job ${job.id} failed in queue ${queue.name}:`, err);
      });

      queue.on('progress', (job, progress) => {
        this.logger.info(`Job ${job.id} progress: ${progress}%`);
      });
    });
  }

  // Queue Management Methods
  async addTrainingJob(type, data, options = {}) {
    const jobOptions = {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: 10,
      removeOnFail: 5,
      ...options
    };

    const job = await this.trainingQueue.add(type, data, jobOptions);
    this.logger.info(`Added training job: ${job.id}`);
    return job;
  }

  async addPreprocessingJob(type, data, options = {}) {
    const jobOptions = {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: 10,
      removeOnFail: 5,
      ...options
    };

    const job = await this.preprocessingQueue.add(type, data, jobOptions);
    this.logger.info(`Added preprocessing job: ${job.id}`);
    return job;
  }

  async addInferenceJob(data, options = {}) {
    const jobOptions = {
      attempts: 3,
      backoff: { type: 'fixed', delay: 1000 },
      removeOnComplete: 10,
      removeOnFail: 5,
      ...options
    };

    const job = await this.inferenceQueue.add('batch-inference', data, jobOptions);
    this.logger.info(`Added inference job: ${job.id}`);
    return job;
  }

  async addDeploymentJob(type, data, options = {}) {
    const jobOptions = {
      attempts: 2,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: 10,
      removeOnFail: 5,
      ...options
    };

    const job = await this.deploymentQueue.add(type, data, jobOptions);
    this.logger.info(`Added deployment job: ${job.id}`);
    return job;
  }

  async addMonitoringJob(type, data, options = {}) {
    const jobOptions = {
      attempts: 2,
      backoff: { type: 'fixed', delay: 3000 },
      removeOnComplete: 10,
      removeOnFail: 5,
      ...options
    };

    const job = await this.monitoringQueue.add(type, data, jobOptions);
    this.logger.info(`Added monitoring job: ${job.id}`);
    return job;
  }

  async addNotificationJob(data, options = {}) {
    const jobOptions = {
      attempts: 5,
      backoff: { type: 'fixed', delay: 1000 },
      removeOnComplete: 100,
      removeOnFail: 20,
      ...options
    };

    const job = await this.preprocessingQueue.add('email-notification', data, jobOptions);
    this.logger.info(`Added notification job: ${job.id}`);
    return job;
  }

  // Job Processing Methods
  async _processTrainingJob(job) {
    const { modelId, trainingConfig, userId } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting training job ${job.id} for model ${modelId}`);

      // Simulate training steps
      const steps = trainingConfig.epochs * Math.ceil(trainingConfig.batchSize / 32);
      let progress = 0;

      for (let epoch = 0; epoch < trainingConfig.epochs; epoch++) {
        // Simulate epoch processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        progress = ((epoch + 1) / trainingConfig.epochs) * 100;
        await job.progress(Math.round(progress));
      }

      // Generate training results
      const results = {
        modelId,
        userId,
        status: 'completed',
        epochs: trainingConfig.epochs,
        finalLoss: Math.random() * 2 + 0.1,
        finalAccuracy: Math.random() * 0.4 + 0.6,
        trainingTime: Date.now() - job.processedOn,
        artifacts: {
          modelPath: `/storage/models/${modelId}/final`,
          logsPath: `/storage/logs/${modelId}/training.log`,
          metricsPath: `/storage/metrics/${modelId}/training.json`
        }
      };

      await job.progress(100);
      this.logger.info(`Training job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Training job ${job.id} failed:`, error);
      throw error;
    }
  }

  async _processValidationJob(job) {
    const { modelId, validationData } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting validation job ${job.id} for model ${modelId}`);

      // Simulate validation process
      await new Promise(resolve => setTimeout(resolve, 3000));
      await job.progress(50);

      // Generate validation results
      const results = {
        modelId,
        status: 'completed',
        accuracy: Math.random() * 0.2 + 0.8,
        precision: Math.random() * 0.2 + 0.7,
        recall: Math.random() * 0.2 + 0.7,
        f1Score: Math.random() * 0.2 + 0.75,
        validationTime: Date.now() - job.processedOn
      };

      await job.progress(100);
      this.logger.info(`Validation job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Validation job ${job.id} failed:`, error);
      throw error;
    }
  }

  async _processDataCleaningJob(job) {
    const { datasetId, cleaningRules } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting data cleaning job ${job.id} for dataset ${datasetId}`);

      // Simulate cleaning process
      const steps = ['Loading data', 'Detecting issues', 'Applying rules', 'Validating results'];
      for (let i = 0; i < steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        await job.progress((i + 1) / steps.length * 100);
      }

      const results = {
        datasetId,
        status: 'completed',
        recordsProcessed: Math.floor(Math.random() * 100000) + 1000,
        issuesFound: Math.floor(Math.random() * 1000) + 50,
        issuesFixed: Math.floor(Math.random() * 900) + 45,
        cleanedPath: `/storage/cleaned/${datasetId}/cleaned.csv`
      };

      await job.progress(100);
      this.logger.info(`Data cleaning job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Data cleaning job ${job.id} failed:`, error);
      throw error;
    }
  }

  async _processFeatureEngineeringJob(job) {
    const { datasetId, featureConfig } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting feature engineering job ${job.id} for dataset ${datasetId}`);

      // Simulate feature engineering
      await new Promise(resolve => setTimeout(resolve, 2000));
      await job.progress(50);

      const results = {
        datasetId,
        status: 'completed',
        originalFeatures: Math.floor(Math.random() * 50) + 10,
        newFeatures: Math.floor(Math.random() * 30) + 5,
        featureImportance: Array.from({ length: 10 }, () => Math.random()),
        engineeredPath: `/storage/engineered/${datasetId}/features.csv`
      };

      await job.progress(100);
      this.logger.info(`Feature engineering job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Feature engineering job ${job.id} failed:`, error);
      throw error;
    }
  }

  async _processBatchInferenceJob(job) {
    const { modelId, inputData, batchSize } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting inference job ${job.id} for model ${modelId}`);

      // Simulate inference process
      const totalBatches = Math.ceil(inputData.length / batchSize);
      
      for (let i = 0; i < totalBatches; i++) {
        await new Promise(resolve => setTimeout(resolve, 500));
        await job.progress((i + 1) / totalBatches * 100);
      }

      const results = {
        modelId,
        status: 'completed',
        totalPredictions: inputData.length,
        averageLatency: Math.random() * 100 + 10,
        results: inputData.map(() => ({
          prediction: Math.random(),
          confidence: Math.random()
        }))
      };

      await job.progress(100);
      this.logger.info(`Inference job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Inference job ${job.id} failed:`, error);
      throw error;
    }
  }

  async _processDeploymentJob(job) {
    const { modelId, deploymentConfig } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting deployment job ${job.id} for model ${modelId}`);

      // Simulate deployment steps
      const steps = ['Validating model', 'Building container', 'Deploying to cluster', 'Health checks'];
      for (let i = 0; i < steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        await job.progress((i + 1) / steps.length * 100);
      }

      const results = {
        modelId,
        status: 'completed',
        deploymentId: `deploy_${Date.now()}`,
        endpoint: `https://api.ml-platform.com/v1/models/${modelId}/predict`,
        version: deploymentConfig.version || '1.0.0',
        scalingConfig: deploymentConfig.scalingConfig
      };

      await job.progress(100);
      this.logger.info(`Deployment job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Deployment job ${job.id} failed:`, error);
      throw error;
    }
  }

  async _processScalingJob(job) {
    const { deploymentId, scalingConfig } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting scaling job ${job.id} for deployment ${deploymentId}`);

      // Simulate scaling process
      await new Promise(resolve => setTimeout(resolve, 2000));
      await job.progress(100);

      const results = {
        deploymentId,
        status: 'completed',
        newReplicas: scalingConfig.targetReplicas,
        oldReplicas: scalingConfig.currentReplicas,
        scalingTime: Date.now() - job.processedOn
      };

      this.logger.info(`Scaling job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Scaling job ${job.id} failed:`, error);
      throw error;
    }
  }

  async _processMonitoringJob(job) {
    const { modelId, monitoringConfig } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting monitoring job ${job.id} for model ${modelId}`);

      // Simulate monitoring
      await new Promise(resolve => setTimeout(resolve, 1000));
      await job.progress(100);

      const results = {
        modelId,
        status: 'completed',
        accuracy: Math.random() * 0.2 + 0.8,
        latency: Math.random() * 50 + 20,
        throughput: Math.random() * 1000 + 500,
        errorRate: Math.random() * 0.01
      };

      this.logger.info(`Monitoring job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Monitoring job ${job.id} failed:`, error);
      throw error;
    }
  }

  async _processDriftDetectionJob(job) {
    const { modelId, referenceData, currentData } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting drift detection job ${job.id} for model ${modelId}`);

      // Simulate drift detection
      await new Promise(resolve => setTimeout(resolve, 1500));
      await job.progress(100);

      const results = {
        modelId,
        status: 'completed',
        driftDetected: Math.random() > 0.7,
        driftScore: Math.random(),
        featureDrifts: Array.from({ length: 10 }, () => Math.random()),
        recommendation: Math.random() > 0.7 ? 'retrain_required' : 'continue_monitoring'
      };

      this.logger.info(`Drift detection job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Drift detection job ${job.id} failed:`, error);
      throw error;
    }
  }

  async _processNotificationJob(job) {
    const { type, recipient, subject, message } = job.data;
    
    try {
      await job.progress(0);
      this.logger.info(`Starting notification job ${job.id} for ${recipient}`);

      // Simulate notification sending
      await new Promise(resolve => setTimeout(resolve, 500));
      await job.progress(100);

      const results = {
        status: 'completed',
        type,
        recipient,
        sentAt: Date.now()
      };

      this.logger.info(`Notification job ${job.id} completed successfully`);
      return results;

    } catch (error) {
      this.logger.error(`Notification job ${job.id} failed:`, error);
      throw error;
    }
  }

  // Queue Status Methods
  async getQueueStats() {
    const stats = {};
    
    const queues = [
      { name: 'training', queue: this.trainingQueue },
      { name: 'preprocessing', queue: this.preprocessingQueue },
      { name: 'inference', queue: this.inferenceQueue },
      { name: 'deployment', queue: this.deploymentQueue },
      { name: 'monitoring', queue: this.monitoringQueue }
    ];

    for (const { name, queue } of queues) {
      stats[name] = {
        waiting: await queue.getWaiting(),
        active: await queue.getActive(),
        completed: await queue.getCompleted(),
        failed: await queue.getFailed()
      };
    }

    return stats;
  }

  async pauseQueue(queueName) {
    const queue = this[`${queueName}Queue`];
    if (queue) {
      await queue.pause();
      this.logger.info(`Queue ${queueName} paused`);
    }
  }

  async resumeQueue(queueName) {
    const queue = this[`${queueName}Queue`];
    if (queue) {
      await queue.resume();
      this.logger.info(`Queue ${queueName} resumed`);
    }
  }

  async cleanCompletedJobs(queueName, olderThan = 24 * 60 * 60 * 1000) {
    const queue = this[`${queueName}Queue`];
    if (queue) {
      const count = await queue.clean(olderThan, 'completed');
      this.logger.info(`Cleaned ${count} completed jobs from ${queueName} queue`);
      return count;
    }
  }

  async disconnect() {
    try {
      await Promise.all([
        this.trainingQueue.close(),
        this.preprocessingQueue.close(),
        this.inferenceQueue.close(),
        this.deploymentQueue.close(),
        this.monitoringQueue.close(),
        this.redis.disconnect()
      ]);
      
      this.logger.info('Queue service disconnected');
    } catch (error) {
      this.logger.error('Queue service disconnect error:', error);
    }
  }
}