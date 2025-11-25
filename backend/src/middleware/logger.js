import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    new winston.transports.File({ filename: 'logs/requests.log' })
  ]
});

// Custom format for request logs
const requestFormat = winston.format.printf(({ timestamp, level, message, ...meta }) => {
  const log = {
    timestamp,
    level,
    ...meta
  };
  return JSON.stringify(log);
});

const requestLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    requestFormat
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/requests.log' })
  ]
});

export const requestLoggerMiddleware = (req, res, next) => {
  const startTime = Date.now();
  
  // Generate request ID
  const requestId = req.headers['x-request-id'] || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  req.requestId = requestId;
  
  // Add request ID to response headers
  res.setHeader('X-Request-ID', requestId);
  
  // Log request start
  requestLogger.info('Request started', {
    requestId,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.userId || 'anonymous',
    contentType: req.get('Content-Type'),
    contentLength: req.get('Content-Length'),
    query: req.query,
    params: req.params
  });
  
  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const duration = Date.now() - startTime;
    
    // Log response
    requestLogger.info('Request completed', {
      requestId,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration,
      responseSize: res.get('Content-Length'),
      userId: req.userId || 'anonymous'
    });
    
    // Call original end method
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
};

// Enhanced request logging with performance metrics
export const performanceLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();
  
  // Capture request size
  let requestSize = 0;
  if (req.get('content-length')) {
    requestSize = parseInt(req.get('content-length'));
  } else if (req.body) {
    requestSize = JSON.stringify(req.body).length;
  }
  
  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const duration = Number(endTime - startTime) / 1000000; // Convert to milliseconds
    
    // Determine log level based on response time
    let logLevel = 'info';
    if (duration > 5000) {
      logLevel = 'warn';
    } else if (duration > 10000) {
      logLevel = 'error';
    }
    
    // Log performance metrics
    logger.log(logLevel, 'Request performance', {
      requestId: req.requestId,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration.toFixed(2)}ms`,
      requestSize: `${(requestSize / 1024).toFixed(2)}KB`,
      responseSize: `${(res.get('content-length') || 0) / 1024}KB`,
      userId: req.userId || 'anonymous',
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    });
    
    // Log slow requests
    if (duration > 2000) {
      logger.warn('Slow request detected', {
        requestId: req.requestId,
        duration: `${duration.toFixed(2)}ms`,
        url: req.originalUrl,
        userId: req.userId || 'anonymous'
      });
    }
  });
  
  next();
};

// Error-specific logging
export const errorLogger = (error, req, res, next) => {
  logger.error('Request error', {
    requestId: req.requestId,
    error: error.message,
    stack: error.stack,
    method: req.method,
    url: req.originalUrl,
    body: req.body,
    query: req.query,
    params: req.params,
    userId: req.userId || 'anonymous',
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    timestamp: new Date().toISOString()
  });
  
  next(error);
};

// Security event logging
export const securityLogger = (event, details) => {
  logger.warn('Security event', {
    event,
    details,
    timestamp: new Date().toISOString(),
    pid: process.pid
  });
};

// Authentication event logging
export const authLogger = (event, userId, details = {}) => {
  const logLevel = event === 'login_success' || event === 'token_refresh' ? 'info' : 'warn';
  
  logger.log(logLevel, 'Authentication event', {
    event,
    userId,
    ...details,
    timestamp: new Date().toISOString()
  });
};

// API usage analytics
export const apiAnalytics = (req, res, next) => {
  res.on('finish', () => {
    // Log API usage for analytics
    const duration = Date.now() - req.startTime;
    
    // Store in database for analytics (optional)
    if (process.env.ENABLE_API_ANALYTICS === 'true' && req.db) {
      req.db.insertOne('api_usage', {
        method: req.method,
        endpoint: req.route?.path || req.originalUrl,
        statusCode: res.statusCode,
        duration,
        userId: req.userId || null,
        timestamp: new Date().toISOString(),
        userAgent: req.get('User-Agent'),
        ip: req.ip
      }).catch(err => {
        logger.error('Failed to log API analytics', { error: err.message });
      });
    }
  });
  
  next();
};

// Database query logging
export const dbLogger = (query, duration, success = true) => {
  if (success) {
    logger.debug('Database query executed', {
      query: query.substring(0, 200) + (query.length > 200 ? '...' : ''),
      duration: `${duration}ms`
    });
  } else {
    logger.error('Database query failed', {
      query: query.substring(0, 200) + (query.length > 200 ? '...' : ''),
      duration: `${duration}ms`
    });
  }
};

// WebSocket event logging
export const websocketLogger = (event, socketId, data = {}) => {
  logger.info('WebSocket event', {
    event,
    socketId,
    data: JSON.stringify(data),
    timestamp: new Date().toISOString()
  });
};

// Job queue logging
export const queueLogger = (action, jobId, data = {}) => {
  logger.info('Queue operation', {
    action,
    jobId,
    data: JSON.stringify(data),
    timestamp: new Date().toISOString()
  });
};