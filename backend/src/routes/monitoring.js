import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { DatabaseService } from '../services/database.js';

const router = express.Router();
const db = new DatabaseService();

// GET /api/monitoring/overview - Get monitoring overview
router.get('/overview', authMiddleware, async (req, res) => {
  try {
    const overview = await db.getMonitoringOverview(req.user.id);
    res.json(overview);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch monitoring overview' });
  }
});

// GET /api/monitoring/models/:id/performance - Get model performance metrics
router.get('/models/:id/performance', authMiddleware, async (req, res) => {
  try {
    const { range = '24h' } = req.query;
    
    const model = await db.getUserModel(req.params.id, req.user.id);
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }
    
    const performance = await db.getModelPerformance(req.params.id, range);
    res.json(performance);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch model performance' });
  }
});

// GET /api/monitoring/deployments/:id/performance - Get deployment performance
router.get('/deployments/:id/performance', authMiddleware, async (req, res) => {
  try {
    const { range = '24h' } = req.query;
    
    const deployment = await db.getDeploymentById(req.params.id);
    if (!deployment || deployment.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Deployment not found' });
    }
    
    const performance = await db.getDeploymentPerformance(req.params.id, range);
    res.json(performance);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deployment performance' });
  }
});

// GET /api/monitoring/alerts - Get active alerts
router.get('/alerts', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const alerts = await db.getUserAlerts(req.user.id, {
      page: parseInt(page),
      limit: parseInt(limit)
    });
    
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

// POST /api/monitoring/alerts - Create alert
router.post('/alerts', authMiddleware, async (req, res) => {
  try {
    const { 
      name,
      resource_type,
      resource_id,
      metric,
      threshold,
      comparison_operator = 'gt',
      notification_channels = ['email']
    } = req.body;
    
    // Validate required fields
    if (!name || !resource_type || !resource_id || !metric || threshold === undefined) {
      return res.status(400).json({ 
        error: 'name, resource_type, resource_id, metric, and threshold are required' 
      });
    }
    
    const alert = await db.createAlert({
      name,
      resource_type,
      resource_id,
      metric,
      threshold: parseFloat(threshold),
      comparison_operator,
      notification_channels: JSON.stringify(notification_channels),
      user_id: req.user.id
    });
    
    res.json({ 
      message: 'Alert created successfully', 
      alert_id: alert.id 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create alert' });
  }
});

// PUT /api/monitoring/alerts/:id - Update alert
router.put('/alerts/:id', authMiddleware, async (req, res) => {
  try {
    const { name, threshold, notification_channels, is_active } = req.body;
    
    await db.updateAlert(req.params.id, {
      name,
      threshold: threshold !== undefined ? parseFloat(threshold) : undefined,
      notification_channels: notification_channels ? JSON.stringify(notification_channels) : undefined,
      is_active
    }, req.user.id);
    
    res.json({ message: 'Alert updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update alert' });
  }
});

// DELETE /api/monitoring/alerts/:id - Delete alert
router.delete('/alerts/:id', authMiddleware, async (req, res) => {
  try {
    await db.deleteAlert(req.params.id, req.user.id);
    res.json({ message: 'Alert deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete alert' });
  }
});

// GET /api/monitoring/resource-usage - Get resource usage
router.get('/resource-usage', authMiddleware, async (req, res) => {
  try {
    const { range = '24h' } = req.query;
    
    const usage = await db.getUserResourceUsage(req.user.id, range);
    res.json(usage);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch resource usage' });
  }
});

// GET /api/monitoring/costs - Get cost analytics
router.get('/costs', authMiddleware, async (req, res) => {
  try {
    const { range = '30d' } = req.query;
    
    const costs = await db.getUserCostAnalytics(req.user.id, range);
    res.json(costs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cost analytics' });
  }
});

// GET /api/monitoring/logs - Get system logs
router.get('/logs', authMiddleware, async (req, res) => {
  try {
    const { 
      level = 'all',
      resource_type,
      resource_id,
      page = 1, 
      limit = 50,
      since 
    } = req.query;
    
    const logs = await db.getUserLogs(req.user.id, {
      level,
      resource_type,
      resource_id,
      page: parseInt(page),
      limit: parseInt(limit),
      since
    });
    
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

// POST /api/monitoring/logs/export - Export logs
router.post('/logs/export', authMiddleware, async (req, res) => {
  try {
    const { 
      level = 'all',
      resource_type,
      resource_id,
      since,
      format = 'json'
    } = req.body;
    
    const exportId = await db.exportLogs({
      user_id: req.user.id,
      level,
      resource_type,
      resource_id,
      since,
      format
    });
    
    res.json({ 
      message: 'Log export initiated', 
      export_id: exportId 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to export logs' });
  }
});

export default router;