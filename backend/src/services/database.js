import knex from 'knex';
import mongoose from 'mongoose';
import Redis from 'ioredis';
import winston from 'winston';

export class DatabaseService {
  constructor() {
    this.postgres = null;
    this.mongo = null;
    this.redis = null;
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: { service: 'database-service' },
      transports: [
        new winston.transports.File({ filename: 'logs/database-error.log', level: 'error' }),
        new winston.transports.File({ filename: 'logs/database-combined.log' }),
        new winston.transports.Console({
          format: winston.format.simple()
        })
      ]
    });
  }

  async connect() {
    try {
      await this.connectPostgreSQL();
      await this.connectMongoDB();
      await this.connectRedis();
      this.logger.info('Database service connected successfully');
    } catch (error) {
      this.logger.error('Database connection failed:', error);
      throw error;
    }
  }

  async connectPostgreSQL() {
    try {
      this.postgres = knex({
        client: 'pg',
        connection: {
          host: process.env.DB_HOST || 'localhost',
          port: process.env.DB_PORT || 5432,
          user: process.env.DB_USER || 'postgres',
          password: process.env.DB_PASSWORD || 'password',
          database: process.env.DB_NAME || 'ml_platform',
          ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
        },
        pool: {
          min: 2,
          max: 20,
          acquireTimeoutMillis: 60000,
          idleTimeoutMillis: 30000,
          createTimeoutMillis: 30000,
          destroyTimeoutMillis: 5000,
          reapIntervalMillis: 1000,
          createRetryIntervalMillis: 200
        },
        migrations: {
          directory: './migrations',
          tableName: 'knex_migrations'
        }
      });

      // Test connection
      await this.postgres.raw('SELECT 1');
      this.logger.info('PostgreSQL connected successfully');
    } catch (error) {
      this.logger.error('PostgreSQL connection failed:', error);
      throw error;
    }
  }

  async connectMongoDB() {
    try {
      const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ml_platform';
      
      mongoose.set('strictQuery', false);
      await mongoose.connect(mongoUri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        bufferMaxEntries: 0,
        bufferCommands: false
      });

      this.mongo = mongoose;
      this.logger.info('MongoDB connected successfully');
    } catch (error) {
      this.logger.error('MongoDB connection failed:', error);
      throw error;
    }
  }

  async connectRedis() {
    try {
      const redisConfig = {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        db: process.env.REDIS_DB || 0,
        retryDelayOnFailover: 100,
        enableReadyCheck: false,
        maxRetriesPerRequest: null,
        lazyConnect: true
      };

      this.redis = new Redis(redisConfig);

      // Test connection
      await this.redis.ping();
      this.logger.info('Redis connected successfully');
    } catch (error) {
      this.logger.error('Redis connection failed:', error);
      throw error;
    }
  }

  // PostgreSQL operations
  getPostgreSQL() {
    if (!this.postgres) throw new Error('PostgreSQL not connected');
    return this.postgres;
  }

  async query(table, conditions = {}) {
    return this.getPostgreSQL()(table).where(conditions);
  }

  async insert(table, data) {
    return this.getPostgreSQL()(table).insert(data).returning('*');
  }

  async update(table, conditions, data) {
    return this.getPostgreSQL()(table).where(conditions).update(data).returning('*');
  }

  async delete(table, conditions) {
    return this.getPostgreSQL()(table).where(conditions).del();
  }

  async transaction(callback) {
    return this.getPostgreSQL().transaction(callback);
  }

  // MongoDB operations
  getMongoDB() {
    if (!this.mongo) throw new Error('MongoDB not connected');
    return this.mongo;
  }

  async findOne(collection, filter = {}) {
    return this.getMongoDB().connection.db().collection(collection).findOne(filter);
  }

  async findMany(collection, filter = {}, options = {}) {
    const cursor = this.getMongoDB().connection.db().collection(collection).find(filter);
    
    if (options.limit) cursor.limit(options.limit);
    if (options.skip) cursor.skip(options.skip);
    if (options.sort) cursor.sort(options.sort);
    
    return cursor.toArray();
  }

  async insertOne(collection, document) {
    return this.getMongoDB().connection.db().collection(collection).insertOne(document);
  }

  async updateOne(collection, filter, update) {
    return this.getMongoDB().connection.db().collection(collection).updateOne(filter, update);
  }

  async deleteOne(collection, filter) {
    return this.getMongoDB().connection.db().collection(collection).deleteOne(filter);
  }

  // Redis operations
  getRedis() {
    if (!this.redis) throw new Error('Redis not connected');
    return this.redis;
  }

  async set(key, value, ttl = null) {
    if (ttl) {
      return this.getRedis().setex(key, ttl, JSON.stringify(value));
    }
    return this.getRedis().set(key, JSON.stringify(value));
  }

  async get(key) {
    const value = await this.getRedis().get(key);
    return value ? JSON.parse(value) : null;
  }

  async delete(key) {
    return this.getRedis().del(key);
  }

  async getHash(key) {
    return this.getRedis().hgetall(key);
  }

  async setHash(key, values) {
    return this.getRedis().hmset(key, values);
  }

  // Database health check
  async healthCheck() {
    const health = {
      status: 'healthy',
      databases: {
        postgresql: false,
        mongodb: false,
        redis: false
      },
      timestamp: new Date().toISOString()
    };

    try {
      // Check PostgreSQL
      await this.getPostgreSQL().raw('SELECT 1');
      health.databases.postgresql = true;
    } catch (error) {
      health.databases.postgresql = false;
      health.status = 'unhealthy';
    }

    try {
      // Check MongoDB
      await this.getMongoDB().connection.db().admin().ping();
      health.databases.mongodb = true;
    } catch (error) {
      health.databases.mongodb = false;
      health.status = 'unhealthy';
    }

    try {
      // Check Redis
      await this.getRedis().ping();
      health.databases.redis = true;
    } catch (error) {
      health.databases.redis = false;
      health.status = 'unhealthy';
    }

    return health;
  }

  async disconnect() {
    try {
      if (this.postgres) {
        await this.postgres.destroy();
      }
      if (this.mongo) {
        await this.mongo.disconnect();
      }
      if (this.redis) {
        await this.redis.disconnect();
      }
      this.logger.info('Database service disconnected');
    } catch (error) {
      this.logger.error('Database disconnect error:', error);
    }
  }
}