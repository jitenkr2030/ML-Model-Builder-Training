import redis from 'redis';

class CacheService {
  constructor() {
    this.client = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      this.client = redis.createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        retry_unfulfilled_commands: true,
        retry_delay_on_failover: 100,
        max_retries_per_request: 3
      });

      this.client.on('error', (err) => {
        console.error('Redis Client Error:', err);
      });

      this.client.on('connect', () => {
        console.log('Redis client connected');
      });

      this.client.on('ready', () => {
        console.log('Redis client ready');
        this.isConnected = true;
      });

      await this.client.connect();
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      this.isConnected = false;
      throw error;
    }
  }

  async disconnect() {
    if (this.client) {
      await this.client.disconnect();
      this.isConnected = false;
    }
  }

  async set(key, value, options = {}) {
    try {
      if (!this.isConnected) {
        console.warn('Redis not connected, skipping cache set');
        return false;
      }

      const { ttl = 3600 } = options; // Default 1 hour TTL
      
      const serializedValue = JSON.stringify(value);
      
      if (ttl > 0) {
        await this.client.setEx(key, ttl, serializedValue);
      } else {
        await this.client.set(key, serializedValue);
      }
      
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  async get(key) {
    try {
      if (!this.isConnected) {
        return null;
      }

      const value = await this.client.get(key);
      
      if (value === null) {
        return null;
      }

      return JSON.parse(value);
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async del(key) {
    try {
      if (!this.isConnected) {
        return false;
      }

      const result = await this.client.del(key);
      return result > 0;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  async exists(key) {
    try {
      if (!this.isConnected) {
        return false;
      }

      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  async expire(key, seconds) {
    try {
      if (!this.isConnected) {
        return false;
      }

      const result = await this.client.expire(key, seconds);
      return result === 1;
    } catch (error) {
      console.error('Cache expire error:', error);
      return false;
    }
  }

  async flushAll() {
    try {
      if (!this.isConnected) {
        return false;
      }

      await this.client.flushAll();
      return true;
    } catch (error) {
      console.error('Cache flush error:', error);
      return false;
    }
  }

  // Cache management for user data
  async cacheUser(userId, userData, ttl = 1800) {
    return await this.set(`user:${userId}`, userData, { ttl });
  }

  async getCachedUser(userId) {
    return await this.get(`user:${userId}`);
  }

  async invalidateUser(userId) {
    return await this.del(`user:${userId}`);
  }

  // Cache management for models
  async cacheModel(modelId, modelData, ttl = 3600) {
    return await this.set(`model:${modelId}`, modelData, { ttl });
  }

  async getCachedModel(modelId) {
    return await this.get(`model:${modelId}`);
  }

  async invalidateModel(modelId) {
    return await this.del(`model:${modelId}`);
  }

  async invalidateUserModels(userId) {
    // This would require pattern matching - in Redis 7+ we could use keys with patterns
    const keys = await this.client.keys(`user:${userId}:models:*`);
    if (keys.length > 0) {
      await this.client.del(keys);
    }
  }

  // Cache management for datasets
  async cacheDataset(datasetId, datasetData, ttl = 1800) {
    return await this.set(`dataset:${datasetId}`, datasetData, { ttl });
  }

  async getCachedDataset(datasetId) {
    return await this.get(`dataset:${datasetId}`);
  }

  async invalidateDataset(datasetId) {
    return await this.del(`dataset:${datasetId}`);
  }

  // Cache management for training jobs
  async cacheTrainingJob(jobId, jobData, ttl = 600) {
    return await this.set(`training:${jobId}`, jobData, { ttl: 600 }); // 10 minutes for training jobs
  }

  async getCachedTrainingJob(jobId) {
    return await this.get(`training:${jobId}`);
  }

  async invalidateTrainingJob(jobId) {
    return await this.del(`training:${jobId}`);
  }

  // Cache management for deployment metrics
  async cacheDeploymentMetrics(deploymentId, metrics, ttl = 300) {
    return await this.set(`metrics:deployment:${deploymentId}`, metrics, { ttl });
  }

  async getCachedDeploymentMetrics(deploymentId) {
    return await this.get(`metrics:deployment:${deploymentId}`);
  }

  // Cache management for user sessions
  async cacheSession(sessionId, sessionData, ttl = 86400) {
    return await this.set(`session:${sessionId}`, sessionData, { ttl }); // 24 hours
  }

  async getCachedSession(sessionId) {
    return await this.get(`session:${sessionId}`);
  }

  async invalidateSession(sessionId) {
    return await this.del(`session:${sessionId}`);
  }

  // Rate limiting cache
  async checkRateLimit(identifier, limit, window) {
    const key = `rate_limit:${identifier}`;
    const current = await this.client.get(key);
    
    if (current === null) {
      await this.client.setEx(key, window, 1);
      return { allowed: true, remaining: limit - 1 };
    }
    
    const count = parseInt(current);
    if (count >= limit) {
      return { allowed: false, remaining: 0, resetTime: await this.client.ttl(key) };
    }
    
    await this.client.incr(key);
    return { allowed: true, remaining: limit - count - 1 };
  }

  // Cache warming for frequently accessed data
  async warmCache(dataMap) {
    const promises = [];
    
    for (const [key, { data, ttl = 3600 }] of Object.entries(dataMap)) {
      promises.push(this.set(key, data, { ttl }));
    }
    
    const results = await Promise.all(promises);
    return results.every(result => result === true);
  }

  // Cache statistics
  async getCacheStats() {
    try {
      if (!this.isConnected) {
        return null;
      }

      const info = await this.client.info();
      const stats = {};
      
      const parseInfo = (info) => {
        const lines = info.split('\r\n');
        const parsed = {};
        
        for (const line of lines) {
          if (line.includes(':')) {
            const [key, value] = line.split(':');
            parsed[key] = value;
          }
        }
        
        return parsed;
      };
      
      return parseInfo(info);
    } catch (error) {
      console.error('Failed to get cache stats:', error);
      return null;
    }
  }

  // Health check
  async healthCheck() {
    try {
      if (!this.isConnected) {
        return { status: 'disconnected', message: 'Redis client not connected' };
      }

      // Test with a ping
      const result = await this.client.ping();
      
      if (result === 'PONG') {
        const stats = await this.getCacheStats();
        return { 
          status: 'healthy', 
          message: 'Redis connection healthy',
          stats
        };
      }
      
      return { status: 'unhealthy', message: 'Redis ping failed' };
    } catch (error) {
      return { 
        status: 'error', 
        message: `Redis health check failed: ${error.message}` 
      };
    }
  }
}

// Export singleton instance
export const cacheService = new CacheService();