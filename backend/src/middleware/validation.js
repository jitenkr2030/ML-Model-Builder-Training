import { body, param, query, validationResult } from 'express-validator';

// Generic validation middleware
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// User validation rules
export const validateUserRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  body('full_name')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Full name is required'),
  validateRequest
];

export const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validateRequest
];

// Model validation rules
export const validateModelCreation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Model name must be between 1 and 100 characters'),
  body('type')
    .isIn(['classification', 'regression', 'clustering', 'nlp', 'vision', 'timeseries'])
    .withMessage('Invalid model type'),
  body('algorithm')
    .trim()
    .notEmpty()
    .withMessage('Algorithm is required'),
  validateRequest
];

export const validateModelId = [
  param('id')
    .isUUID()
    .withMessage('Invalid model ID'),
  validateRequest
];

// Dataset validation rules
export const validateDatasetCreation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Dataset name must be between 1 and 100 characters'),
  body('format')
    .isIn(['csv', 'json', 'xlsx', 'xls', 'txt'])
    .withMessage('Invalid dataset format'),
  validateRequest
];

// Training validation rules
export const validateTrainingStart = [
  body('model_id')
    .isUUID()
    .withMessage('Valid model ID is required'),
  body('dataset_id')
    .isUUID()
    .withMessage('Valid dataset ID is required'),
  body('algorithm')
    .trim()
    .notEmpty()
    .withMessage('Algorithm is required'),
  body('validation_split')
    .isFloat({ min: 0.1, max: 0.5 })
    .withMessage('Validation split must be between 0.1 and 0.5'),
  validateRequest
];

// Deployment validation rules
export const validateDeployment = [
  body('model_id')
    .isUUID()
    .withMessage('Valid model ID is required'),
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Deployment name must be between 1 and 100 characters'),
  body('endpoint_name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Endpoint name must be alphanumeric with underscores or hyphens'),
  validateRequest
];

// Team validation rules
export const validateTeamCreation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Team name must be between 2 and 50 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  validateRequest
];

export const validateTeamInvitation = [
  body('team_id')
    .isUUID()
    .withMessage('Valid team ID is required'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('role')
    .optional()
    .isIn(['admin', 'member', 'viewer'])
    .withMessage('Invalid role'),
  validateRequest
];

// Alert validation rules
export const validateAlertCreation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Alert name must be between 1 and 100 characters'),
  body('resource_type')
    .isIn(['model', 'deployment', 'training_job'])
    .withMessage('Invalid resource type'),
  body('resource_id')
    .isUUID()
    .withMessage('Valid resource ID is required'),
  body('metric')
    .trim()
    .notEmpty()
    .withMessage('Metric is required'),
  body('threshold')
    .isFloat()
    .withMessage('Threshold must be a number'),
  body('comparison_operator')
    .optional()
    .isIn(['gt', 'gte', 'lt', 'lte', 'eq'])
    .withMessage('Invalid comparison operator'),
  validateRequest
];

// Marketplace validation rules
export const validateModelPurchase = [
  param('id')
    .isUUID()
    .withMessage('Valid model ID is required'),
  validateRequest
];

export const validateModelReview = [
  param('id')
    .isUUID()
    .withMessage('Valid model ID is required'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comment must not exceed 1000 characters'),
  validateRequest
];

// Pagination validation
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  validateRequest
];

// Date range validation
export const validateDateRange = [
  query('range')
    .optional()
    .isIn(['1h', '6h', '24h', '7d', '30d', '90d', '1y'])
    .withMessage('Invalid date range'),
  validateRequest
];

// Custom error handling for validation
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorDetails = errors.array();
    const formattedErrors = errorDetails.map(error => ({
      field: error.param,
      message: error.msg,
      value: error.value
    }));
    
    return res.status(400).json({
      error: 'Validation failed',
      details: formattedErrors
    });
  }
  next();
};

// Sanitization middleware
export const sanitizeInput = (req, res, next) => {
  // Basic input sanitization
  const sanitizeString = (str) => {
    if (typeof str !== 'string') return str;
    return str
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<[^>]*>/g, '')
      .trim();
  };
  
  const recursiveSanitize = (obj) => {
    if (Array.isArray(obj)) {
      return obj.map(recursiveSanitize);
    } else if (obj !== null && typeof obj === 'object') {
      const sanitized = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = recursiveSanitize(value);
      }
      return sanitized;
    } else if (typeof obj === 'string') {
      return sanitizeString(obj);
    }
    return obj;
  };
  
  req.body = recursiveSanitize(req.body);
  req.query = recursiveSanitize(req.query);
  req.params = recursiveSanitize(req.params);
  
  next();
};