import jwt from 'jsonwebtoken';
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()]
});

export const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'No valid authentication token provided'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    
    // Get user from database
    const users = await req.db.findMany('users', { id: decoded.userId });
    const user = users[0];

    if (!user) {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'User associated with this token no longer exists'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        error: 'Account disabled',
        message: 'Your account has been disabled'
      });
    }

    // Attach user info to request
    req.userId = user.id;
    req.userRole = user.role;
    req.user = user;

    logger.info('Authenticated user', { userId: user.id, role: user.role });

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'The provided token is invalid'
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expired',
        message: 'Your authentication token has expired'
      });
    }

    logger.error('Authentication error:', error);
    res.status(500).json({
      error: 'Authentication failed',
      message: 'An unexpected error occurred during authentication'
    });
  }
};

// Middleware to check user roles
export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.userRole) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'User must be authenticated'
      });
    }

    const userRoles = Array.isArray(req.userRole) ? req.userRole : [req.userRole];
    const requiredRoles = Array.isArray(roles) ? roles : [roles];

    const hasRole = requiredRoles.some(role => userRoles.includes(role));

    if (!hasRole) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        message: `Required role: ${requiredRoles.join(' or ')}, Your role: ${userRoles.join(', ')}`
      });
    }

    next();
  };
};

// Middleware to check if user owns the resource
export const requireOwnership = (resourceIdParam = 'id') => {
  return (req, res, next) => {
    const resourceId = req.params[resourceIdParam];
    const userId = req.userId;

    if (!resourceId) {
      return res.status(400).json({
        error: 'Missing resource ID',
        message: `Parameter ${resourceIdParam} is required`
      });
    }

    // Store resource ID and owner check function for later use
    req.resourceId = resourceId;
    req.checkOwnership = async () => {
      try {
        // This will be implemented by the route handlers
        // They should check if the resource belongs to the authenticated user
        return true;
      } catch (error) {
        return false;
      }
    };

    next();
  };
};

// Optional authentication middleware (doesn't fail if no token)
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // Continue without authentication
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    
    const users = await req.db.findMany('users', { id: decoded.userId });
    const user = users[0];

    if (user && user.isActive) {
      req.userId = user.id;
      req.userRole = user.role;
      req.user = user;
    }

    next();
  } catch (error) {
    // Ignore authentication errors in optional auth
    next();
  }
};