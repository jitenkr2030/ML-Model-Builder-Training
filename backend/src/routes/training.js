import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { DatabaseService } from '../services/database.js';
import { MLService } from '../services/ml.js';
import { JobQueueService } from '../services/queue.js';

const router = express.Router();
const db = new DatabaseService();
const mlService = new MLService();
const queueService = new JobQueueService();

// GET /api/training - List training jobs
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const jobs = await db.listTrainingJobs(req.user.id, {
      page: parseInt(page),
      limit: parseInt(limit),
      status
    });
    
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch training jobs' });
  }
});

// POST /api/training/start - Start new training job
router.post('/start', authMiddleware, async (req, res) => {
  try {
    const { 
      model_id, 
      dataset_id, 
      algorithm, 
      hyperparameters,
      validation_split = 0.2
    } = req.body;
    
    // Validate required fields
    if (!model_id || !dataset_id || !algorithm) {
      return res.status(400).json({ 
        error: 'model_id, dataset_id, and algorithm are required' 
      });
    }
    
    // Create training job record
    const job = await db.createTrainingJob({
      model_id,
      dataset_id,
      algorithm,
      hyperparameters: JSON.stringify(hyperparameters || {}),
      validation_split,
      status: 'pending',
      user_id: req.user.id
    });
    
    // Add to training queue
    await queueService.addTrainingJob({
      job_id: job.id,
      model_id,
      dataset_id,
      algorithm,
      hyperparameters,
      validation_split,
      user_id: req.user.id
    });
    
    res.json({ 
      message: 'Training job started successfully', 
      job_id: job.id 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to start training job' });
  }
});

// GET /api/training/:id - Get training job details
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const job = await db.getTrainingJobById(req.params.id);
    
    if (!job || job.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Training job not found' });
    }
    
    res.json(job);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch training job' });
  }
});

// GET /api/training/:id/metrics - Get training metrics
router.get('/:id/metrics', authMiddleware, async (req, res) => {
  try {
    const { range = 'last_24h' } = req.query;
    const metrics = await db.getTrainingMetrics(req.params.id, range);
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch training metrics' });
  }
});

// POST /api/training/:id/pause - Pause training job
router.post('/:id/pause', authMiddleware, async (req, res) => {
  try {
    await db.updateTrainingJobStatus(req.params.id, 'paused');
    await queueService.pauseJob(req.params.id);
    
    res.json({ message: 'Training job paused successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to pause training job' });
  }
});

// POST /api/training/:id/resume - Resume training job
router.post('/:id/resume', authMiddleware, async (req, res) => {
  try {
    await db.updateTrainingJobStatus(req.params.id, 'running');
    await queueService.resumeJob(req.params.id);
    
    res.json({ message: 'Training job resumed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to resume training job' });
  }
});

// POST /api/training/:id/stop - Stop training job
router.post('/:id/stop', authMiddleware, async (req, res) => {
  try {
    await db.updateTrainingJobStatus(req.params.id, 'stopped');
    await queueService.removeJob(req.params.id);
    
    res.json({ message: 'Training job stopped successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to stop training job' });
  }
});

// DELETE /api/training/:id - Delete training job
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await db.deleteTrainingJob(req.params.id, req.user.id);
    res.json({ message: 'Training job deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete training job' });
  }
});

// GET /api/training/algorithms - Get available algorithms
router.get('/algorithms/list', authMiddleware, async (req, res) => {
  try {
    const algorithms = await mlService.getAvailableAlgorithms();
    res.json({ algorithms });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch algorithms' });
  }
});

// GET /api/training/templates - Get training templates
router.get('/templates', authMiddleware, async (req, res) => {
  try {
    const templates = await db.getTrainingTemplates();
    res.json({ templates });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch training templates' });
  }
});

export default router;