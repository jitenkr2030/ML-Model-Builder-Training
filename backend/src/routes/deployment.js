import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { DatabaseService } from '../services/database.js';
import { MLService } from '../services/ml.js';
import { JobQueueService } from '../services/queue.js';

const router = express.Router();
const db = new DatabaseService();
const mlService = new MLService();
const queueService = new JobQueueService();

// GET /api/deployment - List deployments
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const deployments = await db.listDeployments(req.user.id, {
      page: parseInt(page),
      limit: parseInt(limit),
      status
    });
    
    res.json(deployments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deployments' });
  }
});

// POST /api/deployment/deploy - Deploy model
router.post('/deploy', authMiddleware, async (req, res) => {
  try {
    const { 
      model_id,
      name,
      description,
      endpoint_name,
      resource_allocation = { cpu: '0.5', memory: '1Gi' },
      scaling_config = { min_replicas: 1, max_replicas: 5 }
    } = req.body;
    
    // Validate required fields
    if (!model_id || !name || !endpoint_name) {
      return res.status(400).json({ 
        error: 'model_id, name, and endpoint_name are required' 
      });
    }
    
    // Create deployment record
    const deployment = await db.createDeployment({
      model_id,
      name,
      description,
      endpoint_name,
      resource_allocation: JSON.stringify(resource_allocation),
      scaling_config: JSON.stringify(scaling_config),
      status: 'deploying',
      endpoint_url: `http://localhost:8000/api/predict/${endpoint_name}`,
      user_id: req.user.id
    });
    
    // Add to deployment queue
    await queueService.addDeploymentJob({
      deployment_id: deployment.id,
      model_id,
      endpoint_name,
      resource_allocation,
      scaling_config,
      user_id: req.user.id
    });
    
    res.json({ 
      message: 'Model deployment started successfully', 
      deployment_id: deployment.id 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to start model deployment' });
  }
});

// GET /api/deployment/:id - Get deployment details
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const deployment = await db.getDeploymentById(req.params.id);
    
    if (!deployment || deployment.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    
    res.json(deployment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deployment' });
  }
});

// POST /api/deployment/:id/test - Test deployment
router.post('/:id/test', authMiddleware, async (req, res) => {
  try {
    const { test_data } = req.body;
    
    const deployment = await db.getDeploymentById(req.params.id);
    if (!deployment || deployment.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    
    const result = await mlService.testDeployment(deployment.id, test_data);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to test deployment' });
  }
});

// POST /api/deployment/:id/scale - Scale deployment
router.post('/:id/scale', authMiddleware, async (req, res) => {
  try {
    const { replicas } = req.body;
    
    await queueService.scaleDeployment(req.params.id, parseInt(replicas));
    
    res.json({ message: 'Deployment scaling initiated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to scale deployment' });
  }
});

// DELETE /api/deployment/:id - Undeploy model
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await queueService.removeDeployment(req.params.id);
    await db.updateDeploymentStatus(req.params.id, 'undeploying');
    
    res.json({ message: 'Model undeployment started successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to undeploy model' });
  }
});

// GET /api/deployment/:id/metrics - Get deployment metrics
router.get('/:id/metrics', authMiddleware, async (req, res) => {
  try {
    const { range = 'last_24h' } = req.query;
    const metrics = await db.getDeploymentMetrics(req.params.id, range);
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deployment metrics' });
  }
});

// GET /api/deployment/:id/logs - Get deployment logs
router.get('/:id/logs', authMiddleware, async (req, res) => {
  try {
    const { lines = 100 } = req.query;
    const logs = await db.getDeploymentLogs(req.params.id, parseInt(lines));
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deployment logs' });
  }
});

// GET /api/deployment/types - Get deployment types
router.get('/types', authMiddleware, async (req, res) => {
  try {
    const types = [
      { 
        id: 'rest_api', 
        name: 'REST API', 
        description: 'Standard HTTP REST endpoint',
        formats: ['json']
      },
      { 
        id: 'websocket', 
        name: 'WebSocket', 
        description: 'Real-time bidirectional communication',
        formats: ['json']
      },
      { 
        id: 'graphql', 
        name: 'GraphQL', 
        description: 'GraphQL API endpoint',
        formats: ['json']
      }
    ];
    
    res.json({ types });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deployment types' });
  }
});

export default router;