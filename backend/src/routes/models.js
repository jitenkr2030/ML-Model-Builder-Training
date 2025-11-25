import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import path from 'path';
import { body, query, param, validationResult } from 'express-validator';
import winston from 'winston';

const router = express.Router();
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()]
});

// Configure multer for file uploads
const upload = multer({
  dest: 'storage/tmp/',
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.h5', '.onnx', '.pb', '.tflite', '.pth', '.pt'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${ext} not supported. Allowed types: ${allowedTypes.join(', ')}`));
    }
  }
});

// Validation middleware
const validateCreateModel = [
  body('name').trim().isLength({ min: 1, max: 100 }),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('problemType').isIn(['classification', 'regression', 'clustering', 'nlp', 'computer_vision', 'time_series']),
  body('architecture').isIn(['sequential', 'functional', 'custom']),
  body('framework').isIn(['tensorflow', 'pytorch', 'scikit-learn', 'xgboost', 'onnx']),
  body('inputShape').isArray({ min: 1, max: 10 }),
  body('outputShape').isArray({ min: 1, max: 10 })
];

const validateUpdateModel = [
  body('name').optional().trim().isLength({ min: 1, max: 100 }),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('tags').optional().isArray(),
  body('isPublic').optional().isBoolean(),
  body('status').optional().isIn(['draft', 'training', 'trained', 'deployed', 'archived'])
];

const validateModelQuery = [
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('offset').optional().isInt({ min: 0 }),
  query('problemType').optional().isIn(['classification', 'regression', 'clustering', 'nlp', 'computer_vision', 'time_series']),
  query('framework').optional().isIn(['tensorflow', 'pytorch', 'scikit-learn', 'xgboost', 'onnx']),
  query('status').optional().isIn(['draft', 'training', 'trained', 'deployed', 'archived']),
  query('sortBy').optional().isIn(['name', 'createdAt', 'updatedAt', 'performance']),
  query('sortOrder').optional().isIn(['asc', 'desc'])
];

// Helper function to check user permissions
function checkModelPermission(userId, model, action) {
  if (model.userId === userId) {
    return true;
  }
  
  if (action === 'read' && model.isPublic) {
    return true;
  }
  
  return false;
}

// Get all models with filtering and pagination
router.get('/', validateModelQuery, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { limit = 20, offset = 0, problemType, framework, status, sortBy = 'updatedAt', sortOrder = 'desc' } = req.query;
    const userId = req.userId;

    // Build query conditions
    const conditions = {
      $or: [
        { userId }, // User's own models
        { isPublic: true } // Public models
      ]
    };

    if (problemType) conditions.problemType = problemType;
    if (framework) conditions.framework = framework;
    if (status) conditions.status = status;

    // Get models with pagination
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    const models = await req.db.findMany('models', conditions, {
      limit: parseInt(limit),
      skip: parseInt(offset),
      sort
    });

    // Get total count
    const totalCount = await req.db.findMany('models', conditions, { count: true });

    res.json({
      success: true,
      data: models,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: totalCount.length
      }
    });

  } catch (error) {
    logger.error('Get models error:', error);
    res.status(500).json({
      error: 'Failed to fetch models',
      message: 'An unexpected error occurred'
    });
  }
});

// Get a specific model
router.get('/:modelId', [param('modelId').isString()], async (req, res) => {
  try {
    const { modelId } = req.params;
    const userId = req.userId;

    const models = await req.db.findMany('models', { id: modelId });
    const model = models[0];

    if (!model) {
      return res.status(404).json({
        error: 'Model not found',
        message: 'The requested model does not exist'
      });
    }

    // Check permissions
    if (!checkModelPermission(userId, model, 'read')) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have permission to view this model'
      });
    }

    // Increment view count if not owner's view
    if (model.userId !== userId) {
      await req.db.updateOne('models', { id: modelId }, { 
        views: (model.views || 0) + 1 
      });
    }

    res.json({
      success: true,
      data: model
    });

  } catch (error) {
    logger.error('Get model error:', error);
    res.status(500).json({
      error: 'Failed to fetch model',
      message: 'An unexpected error occurred'
    });
  }
});

// Create a new model
router.post('/', validateCreateModel, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { name, description, problemType, architecture, framework, inputShape, outputShape } = req.body;
    const userId = req.userId;

    const modelId = `model_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newModel = {
      id: modelId,
      userId,
      name,
      description: description || '',
      problemType,
      architecture,
      framework,
      inputShape,
      outputShape,
      status: 'draft',
      version: '1.0.0',
      tags: [],
      isPublic: false,
      isTrained: false,
      trainingConfig: {},
      metrics: {},
      artifacts: {
        modelPath: null,
        configPath: null,
        logsPath: null
      },
      deployment: {
        isDeployed: false,
        endpoint: null,
        config: {}
      },
      stats: {
        views: 0,
        downloads: 0,
        predictions: 0,
        trainingRuns: 0
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Create model directory
    const modelDir = path.join('storage/models', modelId);
    await fs.mkdir(modelDir, { recursive: true });

    // Save model metadata to database
    await req.db.insertOne('models', newModel);

    logger.info('Model created', { modelId, userId, problemType });

    res.status(201).json({
      success: true,
      message: 'Model created successfully',
      data: newModel
    });

  } catch (error) {
    logger.error('Create model error:', error);
    res.status(500).json({
      error: 'Failed to create model',
      message: 'An unexpected error occurred'
    });
  }
});

// Update a model
router.put('/:modelId', [param('modelId').isString(), ...validateUpdateModel], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { modelId } = req.params;
    const userId = req.userId;
    const updateData = req.body;

    // Get existing model
    const models = await req.db.findMany('models', { id: modelId });
    const model = models[0];

    if (!model) {
      return res.status(404).json({
        error: 'Model not found',
        message: 'The requested model does not exist'
      });
    }

    // Check permissions (only owner can update)
    if (model.userId !== userId) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'Only the model owner can update this model'
      });
    }

    // Update model
    const updatedModel = {
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    await req.db.updateOne('models', { id: modelId }, updatedModel);

    // Get updated model
    const updated = await req.db.findOne('models', { id: modelId });

    logger.info('Model updated', { modelId, userId });

    res.json({
      success: true,
      message: 'Model updated successfully',
      data: updated
    });

  } catch (error) {
    logger.error('Update model error:', error);
    res.status(500).json({
      error: 'Failed to update model',
      message: 'An unexpected error occurred'
    });
  }
});

// Delete a model
router.delete('/:modelId', [param('modelId').isString()], async (req, res) => {
  try {
    const { modelId } = req.params;
    const userId = req.userId;

    // Get existing model
    const models = await req.db.findMany('models', { id: modelId });
    const model = models[0];

    if (!model) {
      return res.status(404).json({
        error: 'Model not found',
        message: 'The requested model does not exist'
      });
    }

    // Check permissions (only owner can delete)
    if (model.userId !== userId) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'Only the model owner can delete this model'
      });
    }

    // Check if model is deployed (prevent deletion of deployed models)
    if (model.deployment?.isDeployed) {
      return res.status(400).json({
        error: 'Cannot delete deployed model',
        message: 'Please undeploy the model before deletion'
      });
    }

    // Delete model files
    const modelDir = path.join('storage/models', modelId);
    try {
      await fs.rm(modelDir, { recursive: true, force: true });
    } catch (error) {
      logger.warn('Failed to delete model files', { modelId, error });
    }

    // Delete from database
    await req.db.deleteOne('models', { id: modelId });

    logger.info('Model deleted', { modelId, userId });

    res.json({
      success: true,
      message: 'Model deleted successfully'
    });

  } catch (error) {
    logger.error('Delete model error:', error);
    res.status(500).json({
      error: 'Failed to delete model',
      message: 'An unexpected error occurred'
    });
  }
});

// Upload model file
router.post('/:modelId/upload', [param('modelId').isString()], upload.single('modelFile'), async (req, res) => {
  try {
    const { modelId } = req.params;
    const userId = req.userId;

    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please select a model file to upload'
      });
    }

    // Get model to verify ownership
    const models = await req.db.findMany('models', { id: modelId });
    const model = models[0];

    if (!model) {
      return res.status(404).json({
        error: 'Model not found',
        message: 'The requested model does not exist'
      });
    }

    if (model.userId !== userId) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'Only the model owner can upload files'
      });
    }

    const fileExt = path.extname(req.file.originalname);
    const modelDir = path.join('storage/models', modelId);
    const fileName = `model${fileExt}`;
    const filePath = path.join(modelDir, fileName);

    // Move uploaded file to model directory
    await fs.rename(req.file.path, filePath);

    // Update model with file path
    await req.db.updateOne('models', { id: modelId }, {
      'artifacts.modelPath': filePath,
      'artifacts.originalName': req.file.originalname,
      updatedAt: new Date().toISOString()
    });

    logger.info('Model file uploaded', { modelId, userId, fileName });

    res.json({
      success: true,
      message: 'Model file uploaded successfully',
      data: {
        fileName: req.file.originalname,
        fileSize: req.file.size,
        modelPath: filePath
      }
    });

  } catch (error) {
    logger.error('Upload model file error:', error);
    
    // Clean up uploaded file if error occurred
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        logger.warn('Failed to clean up uploaded file', unlinkError);
      }
    }
    
    res.status(500).json({
      error: 'Failed to upload model file',
      message: 'An unexpected error occurred'
    });
  }
});

// Download model file
router.get('/:modelId/download', [param('modelId').isString()], async (req, res) => {
  try {
    const { modelId } = req.params;
    const userId = req.userId;

    // Get model
    const models = await req.db.findMany('models', { id: modelId });
    const model = models[0];

    if (!model) {
      return res.status(404).json({
        error: 'Model not found',
        message: 'The requested model does not exist'
      });
    }

    // Check permissions
    if (!checkModelPermission(userId, model, 'read')) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have permission to download this model'
      });
    }

    if (!model.artifacts?.modelPath) {
      return res.status(404).json({
        error: 'No model file',
        message: 'This model does not have an uploaded file'
      });
    }

    const filePath = model.artifacts.modelPath;
    
    // Check if file exists
    try {
      await fs.access(filePath);
    } catch (error) {
      return res.status(404).json({
        error: 'File not found',
        message: 'The model file was not found'
      });
    }

    // Increment download count
    await req.db.updateOne('models', { id: modelId }, {
      'stats.downloads': (model.stats?.downloads || 0) + 1
    });

    // Send file
    const fileName = path.basename(filePath);
    res.download(filePath, fileName);

    logger.info('Model downloaded', { modelId, userId });

  } catch (error) {
    logger.error('Download model error:', error);
    res.status(500).json({
      error: 'Failed to download model',
      message: 'An unexpected error occurred'
    });
  }
});

// Clone a model (create a copy)
router.post('/:modelId/clone', [param('modelId').isString()], async (req, res) => {
  try {
    const { modelId } = req.params;
    const userId = req.userId;
    const { name } = req.body;

    // Get original model
    const models = await req.db.findMany('models', { id: modelId });
    const originalModel = models[0];

    if (!originalModel) {
      return res.status(404).json({
        error: 'Model not found',
        message: 'The requested model does not exist'
      });
    }

    // Check permissions
    if (!checkModelPermission(userId, originalModel, 'read')) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You do not have permission to clone this model'
      });
    }

    // Create new model ID
    const newModelId = `model_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Create cloned model (reset training-specific fields)
    const clonedModel = {
      ...originalModel,
      id: newModelId,
      userId,
      name: name || `${originalModel.name} (Copy)`,
      status: 'draft',
      isTrained: false,
      trainingConfig: {},
      metrics: {},
      deployment: {
        isDeployed: false,
        endpoint: null,
        config: {}
      },
      stats: {
        views: 0,
        downloads: 0,
        predictions: 0,
        trainingRuns: 0
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Remove MongoDB-specific fields
    delete clonedModel._id;

    await req.db.insertOne('models', clonedModel);

    logger.info('Model cloned', { originalModelId: modelId, newModelId, userId });

    res.status(201).json({
      success: true,
      message: 'Model cloned successfully',
      data: clonedModel
    });

  } catch (error) {
    logger.error('Clone model error:', error);
    res.status(500).json({
      error: 'Failed to clone model',
      message: 'An unexpected error occurred'
    });
  }
});

export default router;